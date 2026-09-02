/**
 * Tests para el componente Panic (botón de pánico).
 *
 * IMPORTANTE:
 * 1) Instala la librería de testing si no la tienes:
 *      npm install --save-dev @testing-library/react-native
 *
 * 2) Ajusta el import de "Panic" más abajo a la ruta real de tu archivo,
 *    por ejemplo:
 *      import Panic from "../app/panic";
 *    o donde sea que esté ubicado el componente que me pasaste.
 *
 * 3) Como no tengo el código de PanicButton, TopButton y ServiceCard,
 *    los mockeamos como componentes simples con testID para poder
 *    simular toques sin depender de su implementación interna.
 */

import React from "react";
import { render, fireEvent, waitFor, act } from "@testing-library/react-native";
import { Alert } from "react-native";

// ── Ajusta esta ruta a donde esté realmente tu componente ──────────────────
import Panic from "../app/panic";

// ── MOCKS DE COMPONENTES HIJOS ──────────────────────────────────────────────
jest.mock("../components/PanicButton", () => {
  const { TouchableOpacity, Text } = require("react-native");
  return function MockPanicButton(props: any) {
    return (
      <TouchableOpacity
        testID="panic-button"
        onPressIn={props.onPressIn}
        onPressOut={props.onPressOut}
        disabled={props.disabled}
      >
        <Text>{props.grabando ? "grabando" : "panic"}</Text>
      </TouchableOpacity>
    );
  };
});

jest.mock("../components/TopButton", () => {
  const { TouchableOpacity, Text } = require("react-native");
  return function MockTopButton(props: any) {
    return (
      <TouchableOpacity testID={`top-button-${props.title}`} onPress={props.onPress}>
        <Text>{props.title}</Text>
      </TouchableOpacity>
    );
  };
});

jest.mock("../components/ServiceCard", () => {
  const { View, Text } = require("react-native");
  return function MockServiceCard(props: any) {
    return (
      <View testID={`service-card-${props.title}`}>
        <Text>{props.title}</Text>
      </View>
    );
  };
});

// ── MOCKS DE DEPENDENCIAS EXTERNAS ──────────────────────────────────────────
const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));
import AsyncStorage from "@react-native-async-storage/async-storage";

jest.mock("expo-av", () => ({
  Audio: {
    requestPermissionsAsync: jest.fn(),
    setAudioModeAsync: jest.fn(),
    Recording: {
      createAsync: jest.fn(),
    },
    RecordingOptionsPresets: { HIGH_QUALITY: {} },
  },
}));
import { Audio } from "expo-av";

jest.mock("expo-location", () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));
import * as Location from "expo-location";

jest.mock("expo-file-system/legacy", () => ({
  readAsStringAsync: jest.fn(),
}));
import * as FileSystem from "expo-file-system/legacy";

jest.mock("base64-arraybuffer", () => ({
  decode: jest.fn(() => new ArrayBuffer(8)),
}));

const mockUpload = jest.fn();
const mockGetPublicUrl = jest.fn();
const mockInsert = jest.fn();
const mockSingle = jest.fn(); // controla la respuesta de usuario_ciudadano
jest.mock("../services/supabase", () => ({
  supabase: {
    storage: {
      from: () => ({
        upload: (...args: any[]) => mockUpload(...args),
        getPublicUrl: (...args: any[]) => mockGetPublicUrl(...args),
      }),
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          single: (...args: any[]) => mockSingle(...args),
        }),
      }),
      insert: (...args: any[]) => mockInsert(...args),
    }),
  },
}));

jest.spyOn(Alert, "alert");

// ── HELPERS ──────────────────────────────────────────────────────────────
beforeEach(() => {
  jest.clearAllMocks();
  (AsyncStorage.getItem as jest.Mock).mockResolvedValue("1"); // id_usuario por defecto
  mockSingle.mockResolvedValue({ data: { id_estado_ciudadano: 1 } }); // cuenta NO suspendida por defecto
});

// ── TESTS ────────────────────────────────────────────────────────────────
describe("Panic screen", () => {
  it("muestra el título y el texto de instrucciones", async () => {
    const { getByText } = await render(<Panic />);
    expect(getByText("BOTÓN DE PÁNICO")).toBeTruthy();
    expect(getByText(/Mantenga presionado el botón/)).toBeTruthy();
  });

  it("si la cuenta está suspendida, muestra alerta y bloquea el botón", async () => {
    // Mock: usuario suspendido (id_estado_ciudadano = 4), solo para este test
    mockSingle.mockResolvedValueOnce({ data: { id_estado_ciudadano: 4 } });

    const { getByTestId, getByText } = await render(<Panic />);

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "⛔ Cuenta suspendida",
        expect.stringContaining("suspendida"),
        expect.any(Array),
      );
    });

    expect(getByText("Cuenta suspendida")).toBeTruthy();
    expect(getByTestId("panic-button")).toBeDisabled();
  });

  it("no inicia grabación si se deniega el permiso de micrófono", async () => {
    (Audio.requestPermissionsAsync as jest.Mock).mockResolvedValue({ granted: false });

    const { getByTestId } = await render(<Panic />);
    await act(async () => {
      fireEvent(getByTestId("panic-button"), "pressIn");
    });

    expect(Alert.alert).toHaveBeenCalledWith(
      "Permiso denegado",
      "Debe permitir el acceso al micrófono",
    );
    expect(Audio.Recording.createAsync).not.toHaveBeenCalled();
  });

  it("inicia grabación correctamente cuando el permiso es concedido", async () => {
    (Audio.requestPermissionsAsync as jest.Mock).mockResolvedValue({ granted: true });
    (Audio.Recording.createAsync as jest.Mock).mockResolvedValue({
      recording: { stopAndUnloadAsync: jest.fn(), getURI: () => "file://audio.m4a" },
    });

    const { getByTestId, getByText } = await render(<Panic />);
    await act(async () => {
      fireEvent(getByTestId("panic-button"), "pressIn");
    });

    expect(Audio.setAudioModeAsync).toHaveBeenCalled();
    expect(getByText("Grabando emergencia...")).toBeTruthy();
  });

  it("al soltar el botón, pide confirmación antes de enviar la alerta", async () => {
    const stopAndUnloadAsync = jest.fn();
    (Audio.requestPermissionsAsync as jest.Mock).mockResolvedValue({ granted: true });
    (Audio.Recording.createAsync as jest.Mock).mockResolvedValue({
      recording: { stopAndUnloadAsync, getURI: () => "file://audio.m4a" },
    });

    const { getByTestId } = await render(<Panic />);

    await act(async () => {
      fireEvent(getByTestId("panic-button"), "pressIn");
    });
    await act(async () => {
      fireEvent(getByTestId("panic-button"), "pressOut");
    });

    expect(stopAndUnloadAsync).toHaveBeenCalled();
    expect(Alert.alert).toHaveBeenCalledWith(
      "Enviar alerta",
      "¿Desea enviar la alerta de pánico?",
      expect.any(Array),
    );
  });

  it("envía la alerta correctamente cuando se confirma el envío", async () => {
    const stopAndUnloadAsync = jest.fn();
    (Audio.requestPermissionsAsync as jest.Mock).mockResolvedValue({ granted: true });
    (Audio.Recording.createAsync as jest.Mock).mockResolvedValue({
      recording: { stopAndUnloadAsync, getURI: () => "file://audio.m4a" },
    });
    (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
      status: "granted",
    });
    (Location.getCurrentPositionAsync as jest.Mock).mockResolvedValue({
      coords: { latitude: -17.39, longitude: -66.15 },
    });
    (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue("base64string");
    mockUpload.mockResolvedValue({ error: null });
    mockGetPublicUrl.mockReturnValue({ data: { publicUrl: "https://audio.test/audio.m4a" } });
    mockInsert.mockResolvedValue({ error: null });

    // Interceptamos el Alert.alert de confirmación para simular que el usuario presiona "Enviar"
    (Alert.alert as jest.Mock).mockImplementation((title, _msg, buttons) => {
      if (title === "Enviar alerta") {
        const enviarBtn = buttons?.find((b: any) => b.text === "Enviar");
        enviarBtn?.onPress?.();
      }
    });

    const { getByTestId } = await render(<Panic />);

    await act(async () => {
      fireEvent(getByTestId("panic-button"), "pressIn");
    });
    await act(async () => {
      fireEvent(getByTestId("panic-button"), "pressOut");
    });

    await waitFor(() => {
      expect(mockUpload).toHaveBeenCalled();
      expect(mockInsert).toHaveBeenCalled();
    });

    expect(Alert.alert).toHaveBeenCalledWith(
      "Alerta enviada",
      "La alerta fue registrada correctamente",
    );
  });

  it("irADenuncia: bloquea si la cuenta no está verificada (estado 1)", async () => {
    (AsyncStorage.getItem as jest.Mock).mockImplementation((key: string) => {
      if (key === "id_estado_cuenta") return Promise.resolve("1");
      return Promise.resolve("1");
    });

    const { getByTestId } = await render(<Panic />);
    await act(async () => {
      fireEvent.press(getByTestId("top-button-Alerta Ciudadana"));
    });

    expect(Alert.alert).toHaveBeenCalledWith(
      "⚠️ Cuenta no verificada",
      expect.stringContaining("verificada"),
      expect.any(Array),
    );
    expect(mockPush).not.toHaveBeenCalledWith("/denuncia");
  });

  it("irADenuncia: navega a /denuncia si la cuenta está verificada (estado != 1,4,5)", async () => {
    (AsyncStorage.getItem as jest.Mock).mockImplementation((key: string) => {
      if (key === "id_estado_cuenta") return Promise.resolve("2");
      return Promise.resolve("1");
    });

    const { getByTestId } = await render(<Panic />);
    await act(async () => {
      fireEvent.press(getByTestId("top-button-Alerta Ciudadana"));
    });

    expect(mockPush).toHaveBeenCalledWith("/denuncia");
  });

  it("navega correctamente al presionar Tutorial, Historial y Perfil", async () => {
    const { getByTestId } = await render(<Panic />);

    fireEvent.press(getByTestId("top-button-Tutorial"));
    expect(mockPush).toHaveBeenCalledWith("/tutorial");

    fireEvent.press(getByTestId("top-button-Historial"));
    expect(mockPush).toHaveBeenCalledWith("/historial");

    fireEvent.press(getByTestId("top-button-Perfil"));
    expect(mockPush).toHaveBeenCalledWith("/perfil");
  });
});
