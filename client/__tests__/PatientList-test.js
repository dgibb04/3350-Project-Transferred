import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import PatientList from "../components/PatientList"; 

jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

global.alert = jest.fn(); // Mock global alert

describe("PatientList Component", () => {
  const mockSwitchPage = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    AsyncStorage.getItem.mockResolvedValue(null);
  });

  it("should navigate to PatientHistory and save patient data on selection", async () => {
    const { getByText } = render(<PatientList switchPage={mockSwitchPage} />);

    const patientButton = getByText("John Doe");
    fireEvent.press(patientButton);

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        "selectedPatient",
        JSON.stringify({ patientId: 1, patientName: "John Doe" })
      );
      expect(mockSwitchPage).toHaveBeenCalledTimes(1);
      expect(mockSwitchPage).toHaveBeenCalledWith("PatientHistory", {
        patientId: 1,
        patientName: "John Doe",
      });
    });
  });

  it("should clear saved patient data when Clear button is pressed", async () => {
    const { getByText } = render(<PatientList switchPage={mockSwitchPage} />);

    fireEvent.press(getByText("Clear Saved Patient Data"));

    await waitFor(() => {
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith("selectedPatient");
      expect(global.alert).toHaveBeenCalledWith("Saved patient data cleared!");
    });
  });

  it("should navigate to Home when Home button is pressed", async () => {
    const { getByText } = render(<PatientList switchPage={mockSwitchPage} />);

    fireEvent.press(getByText("Home"));

    await waitFor(() => {
      expect(mockSwitchPage).toHaveBeenCalledTimes(1);
      expect(mockSwitchPage).toHaveBeenCalledWith("home");
    });
  });
});
