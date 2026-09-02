/**
 * Tests para el componente Denuncia (alerta ciudadana).
 *
 * IMPORTANTE:
 * 1) Requiere @testing-library/react-native (ya instalado según Panic.test.tsx).
 * 2) Ajusta el import de "Denuncia" más abajo a la ruta real de tu archivo,
 *    por ejemplo: import Denuncia from "../app/denuncia";
 */

import React from "react";
import { render, fireEvent, waitFor, act } from "@testing-library/react-native";
import { Alert } from "react-native";

// ── Ajusta esta ruta a donde esté realmente tu componente ──────────────────
import Denuncia from "../app/denuncia";

// ── MOCKS DE ICONOS (evita cargar fuentes reales en el test) ───────────────
jest.mock("@expo/vector-icons", () => {
  const { Text } = require("react-native");
  return { MaterialIcons: (props: any) => <Text>{props.name}</Text> };
});

// ── MOCKS DE DEPENDENCIAS EXTERNAS ──────────────────────────────────────────
const mockBack = jest.fn();
jest.mock("expo-router", () => ({
  router: { back: (...args: any[]) => mockBack(...args) },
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
    Recording: { createAsync: jest.fn() },
    RecordingOptionsPresets: { HIGH_QUALITY: {} },
  },
}));
import { Audio } from "expo-av";

jest.mock("expo-location", () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));
import * as Location from "expo-location";

jest.mock("expo-image-picker", () => ({
  launchImageLibraryAsync: jest.fn(),
}));
import * as ImagePicker from "expo-image-picker";

jest.mock("expo-file-system/legacy", () => ({
  readAsStringAsync: jest.fn(),
}));
import * as FileSystem from "expo-file-system/legacy";

jest.mock("base64-arraybuffer", () => ({
  decode: jest.fn(() => new ArrayBuffer(8)),
}));

const mockUpload = jest.fn();
const mockGetPublicUrl = jest.fn();
const mockInsertAlerta = jest.fn();
const mockInsertEvidencia = jest.fn();
const mockSelect = jest.fn();
jest.mock("../services/supabase", () => ({
  supabase: {
    storage: {
      from: () => ({
        upload: (...args: any[]) => mockUpload(...args),
        getPublicUrl: (...args: any[]) => mockGetPublicUrl(...args),
      }),
    },
    from: (table: string) => {
      if (table === "alerta") {
        return {
          insert: (...args: any[]) => {
            mockInsertAlerta(...args);
            return {
              select: () => ({
                single: (...selArgs: any[]) => mockSelect(...selArgs),
              }),
            };
          },
        };
      }
      return {
        insert: (...args: any[]) => mockInsertEvidencia(...args),
      };
    },
  },
}));

jest.spyOn(Alert, "alert");

// ── HELPERS ──────────────────────────────────────────────────────────────
beforeEach(() => {
  jest.clearAllMocks();
  (AsyncStorage.getItem as jest.Mock).mockImplementation((key: string) => {
    if (key === "id_estado_cuenta") return Promise.resolve("2"); // verificada por defecto
    if (key === "id_usuario") return Promise.resolve("1");
    return Promise.resolve(null);
  });
  mockSelect.mockResolvedValue({
    data: { id_alerta: 99 },
    error: null,
  });
});

// Simula que el usuario presiona "Sí, enviar" en el Alert de confirmación
function confirmarEnvioAlPresionar() {
  (Alert.alert as jest.Mock).mockImplementation((title, _msg, buttons) => {
    if (title === "Confirmar envío") {
      const btn = buttons?.find((b: any) => b.text === "Sí, enviar");
      btn?.onPress?.();
    }
  });
}

// ── TESTS ────────────────────────────────────────────────────────────────
describe("Denuncia screen", () => {
  it("muestra el título y los textos principales", async () => {
    const { getByText } = await render(<Denuncia />);
    expect(getByText("ALERTAS CIUDADANAS")).toBeTruthy();
    expect(getByText("PRESIONA PARA GRABAR")).toBeTruthy();
    expect(getByText("ENVIAR ALERTA CIUDADANA")).toBeTruthy();
  });

  it("si la cuenta está suspendida, muestra alerta y vuelve atrás", async () => {
    (AsyncStorage.getItem as jest.Mock).mockImplementation((key: string) => {
      if (key === "id_estado_cuenta") return Promise.resolve("4");
      return Promise.resolve("1");
    });

    await render(<Denuncia />);

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "⛔ Cuenta suspendida",
        expect.stringContaining("comando policial"),
        expect.any(Array),
      );
    });

    const call = (Alert.alert as jest.Mock).mock.calls[0];
    call[2][0].onPress();
    expect(mockBack).toHaveBeenCalled();
  });

  it("si la cuenta no está verificada, muestra alerta de advertencia", async () => {
    (AsyncStorage.getItem as jest.Mock).mockImplementation((key: string) => {
      if (key === "id_estado_cuenta") return Promise.resolve("1");
      return Promise.resolve("1");
    });

    await render(<Denuncia />);

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "⚠️ Cuenta no verificada",
        expect.stringContaining("verificada"),
        expect.any(Array),
      );
    });
  });

  it("obtenerUbicacion: muestra alerta si se deniega el permiso", async () => {
    (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
      status: "denied",
    });

    const { getByText } = await render(<Denuncia />);
    await act(async () => {
      fireEvent.press(getByText("Obtener ubicación actual"));
    });

    expect(Alert.alert).toHaveBeenCalledWith(
      "Permiso denegado",
      "Debe permitir acceso a la ubicación",
    );
  });

  it("obtenerUbicacion: actualiza el texto cuando el permiso es concedido", async () => {
    (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
      status: "granted",
    });
    (Location.getCurrentPositionAsync as jest.Mock).mockResolvedValue({
      coords: { latitude: -17.39, longitude: -66.15 },
    });

    const { getByText } = await render(<Denuncia />);
    await act(async () => {
      fireEvent.press(getByText("Obtener ubicación actual"));
    });

    expect(getByText("-17.39, -66.15")).toBeTruthy();
  });

  it("iniciarGrabacion: muestra alerta si se deniega el permiso de micrófono", async () => {
    (Audio.requestPermissionsAsync as jest.Mock).mockResolvedValue({ status: "denied" });

    const { getByText } = await render(<Denuncia />);
    await act(async () => {
      fireEvent.press(getByText("keyboard-voice")); // ícono del botón de grabar
    });

    expect(Alert.alert).toHaveBeenCalledWith(
      "Permiso requerido",
      "Debe permitir acceso al micrófono",
    );
    expect(Audio.Recording.createAsync).not.toHaveBeenCalled();
  });

  it("graba y detiene el audio correctamente, mostrando opción de eliminar", async () => {
    const stopAndUnloadAsync = jest.fn();
    (Audio.requestPermissionsAsync as jest.Mock).mockResolvedValue({ status: "granted" });
    (Audio.Recording.createAsync as jest.Mock).mockResolvedValue({
      recording: { stopAndUnloadAsync, getURI: () => "file://audio.m4a" },
    });

    const { getByText } = await render(<Denuncia />);

    await act(async () => {
      fireEvent.press(getByText("keyboard-voice")); // ícono: iniciar grabación
    });
    expect(getByText("GRABANDO... PRESIONA PARA DETENER")).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByText("stop")); // ícono: detener grabación
    });

    expect(stopAndUnloadAsync).toHaveBeenCalled();
    expect(getByText("✓ AUDIO LISTO PARA ENVIAR")).toBeTruthy();
    expect(getByText("Eliminar audio")).toBeTruthy();
  });

  it("seleccionarArchivo: agrega evidencias válidas a la lista", async () => {
    (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValue({
      canceled: false,
      assets: [{ uri: "file://foto1.jpg", fileSize: 1000, mimeType: "image/jpeg" }],
    });

    const { getByText } = await render(<Denuncia />);
    await act(async () => {
      fireEvent.press(getByText("Seleccionar archivos"));
    });

    expect(getByText("Evidencia 1")).toBeTruthy();
  });

  it("seleccionarArchivo: rechaza archivos que superan 10MB", async () => {
    (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValue({
      canceled: false,
      assets: [
        { uri: "file://grande.mp4", fileSize: 15000000, fileName: "grande.mp4", mimeType: "video/mp4" },
      ],
    });

    const { getByText, queryByText } = await render(<Denuncia />);
    await act(async () => {
      fireEvent.press(getByText("Seleccionar archivos"));
    });

    expect(Alert.alert).toHaveBeenCalledWith(
      "Archivo demasiado grande",
      expect.stringContaining("10MB"),
    );
    expect(queryByText("Evidencia 1")).toBeNull();
  });

  it("enviarDenuncia: pide ubicación si falta", async () => {
    const { getByText } = await render(<Denuncia />);
    await act(async () => {
      fireEvent.press(getByText("ENVIAR ALERTA CIUDADANA"));
    });

    expect(Alert.alert).toHaveBeenCalledWith(
      "Ubicación requerida",
      "Debe obtener la ubicación",
    );
  });

  it("enviarDenuncia: pide descripción si falta (con ubicación ya obtenida)", async () => {
    (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
      status: "granted",
    });
    (Location.getCurrentPositionAsync as jest.Mock).mockResolvedValue({
      coords: { latitude: -17.39, longitude: -66.15 },
    });

    const { getByText } = await render(<Denuncia />);
    await act(async () => {
      fireEvent.press(getByText("Obtener ubicación actual"));
    });
    await act(async () => {
      fireEvent.press(getByText("ENVIAR ALERTA CIUDADANA"));
    });

    expect(Alert.alert).toHaveBeenCalledWith(
      "Descripción requerida",
      "Debe ingresar una descripción",
    );
  });

  it("envía la denuncia correctamente cuando se confirma el envío", async () => {
    (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
      status: "granted",
    });
    (Location.getCurrentPositionAsync as jest.Mock).mockResolvedValue({
      coords: { latitude: -17.39, longitude: -66.15 },
    });
    mockInsertAlerta.mockReturnValue(undefined);
    confirmarEnvioAlPresionar();

    const { getByText, getByPlaceholderText } = await render(<Denuncia />);

    await act(async () => {
      fireEvent.press(getByText("Obtener ubicación actual"));
    });
    await act(async () => {
      fireEvent.changeText(
        getByPlaceholderText("Describe los hechos..."),
        "Robo en la calle principal",
      );
    });
    await act(async () => {
      fireEvent.press(getByText("ENVIAR ALERTA CIUDADANA"));
    });

    await waitFor(() => {
      expect(mockInsertAlerta).toHaveBeenCalled();
    });

    expect(Alert.alert).toHaveBeenCalledWith(
      "Alerta enviada",
      "La denuncia fue registrada correctamente",
    );
    expect(mockBack).toHaveBeenCalled();
  });
});
