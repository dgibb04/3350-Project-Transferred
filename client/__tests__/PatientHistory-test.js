import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import PatientHistory from "../components/PatientHistory";

describe("PatientHistory Component", () => {
  const mockSwitchPage = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render all patient visits initially", async () => {
    const { getByText, queryAllByText } = render(
      <PatientHistory switchPage={mockSwitchPage} patientId={1} patientName="John Doe" />
    );

    await waitFor(() => {
      expect(getByText(/History for John Doe/i)).toBeTruthy();

      expect(
        queryAllByText(/Blood Test|Routine Checkup/).some((node) =>
          node.props.children.includes("Blood Test")
        )
      ).toBeTruthy();

      expect(
        queryAllByText(/Blood Test|Routine Checkup/).some((node) =>
          node.props.children.includes("Routine Checkup")
        )
      ).toBeTruthy();
    });
  });

  it("should filter visits by date range", async () => {
    const { getByText, getAllByPlaceholderText, queryAllByText } = render(
      <PatientHistory switchPage={mockSwitchPage} patientId={1} patientName="John Doe" />
    );

    const dateInputs = getAllByPlaceholderText("YYYY-MM-DD");
    fireEvent.changeText(dateInputs[0], "2023-01-01"); // Start Date
    fireEvent.changeText(dateInputs[1], "2023-01-20"); // End Date
    fireEvent.press(getByText("Apply Filter"));

    await waitFor(() => {
      expect(
        queryAllByText(/Routine Checkup/).some((node) =>
          node.props.children.includes("Routine Checkup")
        )
      ).toBeTruthy();

      expect(
        queryAllByText(/Blood Test/).some((node) =>
          node.props.children.includes("Blood Test")
        )
      ).toBeFalsy(); // Blood Test should be filtered out
    });
  });

  it("should clear filters and display all visits", async () => {
    const { getByText, getAllByPlaceholderText, queryAllByText } = render(
      <PatientHistory switchPage={mockSwitchPage} patientId={1} patientName="John Doe" />
    );

    const dateInputs = getAllByPlaceholderText("YYYY-MM-DD");
    fireEvent.changeText(dateInputs[0], "2023-01-01"); // Start Date
    fireEvent.changeText(dateInputs[1], "2023-01-20"); // End Date
    fireEvent.press(getByText("Apply Filter"));

    // Clear the filter
    fireEvent.press(getByText("Clear Filter"));

    await waitFor(() => {
      expect(
        queryAllByText(/Blood Test|Routine Checkup/).some((node) =>
          node.props.children.includes("Blood Test")
        )
      ).toBeTruthy();

      expect(
        queryAllByText(/Blood Test|Routine Checkup/).some((node) =>
          node.props.children.includes("Routine Checkup")
        )
      ).toBeTruthy();
    });
  });

  it("should display expanded visit details", async () => {
    const { queryAllByText, getByText } = render(
        <PatientHistory switchPage={mockSwitchPage} patientId={1} patientName="John Doe" />
    );

    // Ensure visits are loaded first
    await waitFor(() => {
        expect(queryAllByText(/Routine Checkup/).length).toBeGreaterThan(0);
    });

    // Expand details for Routine Checkup
    const visitItems = queryAllByText(/Routine Checkup/);
    expect(visitItems.length).toBeGreaterThan(0);

    fireEvent.press(visitItems[0]);

    // Wait for expanded details to appear
    await waitFor(() => {
        const expandedElements = queryAllByText(/Lab Results|Medications|Diagnoses/);
        
        // Flatten nested arrays and convert to strings
        const expandedText = expandedElements.map(el => el.props.children).flat().join("");

        console.log("Expanded Elements After Flattening: ", expandedText);

        expect(expandedText.includes("Lab Results: Pending")).toBeTruthy();
        expect(expandedText.includes("Medications: Vitamin D")).toBeTruthy();
        expect(expandedText.includes("Diagnoses: Deficiency")).toBeTruthy();
    });
});


it("should switch back to Patient List on return button click", async () => {
    const { getByText } = render(
        <PatientHistory switchPage={mockSwitchPage} patientId={1} patientName="John Doe" />
    );

    // Ensure button is rendered before clicking
    await waitFor(() => {
        expect(getByText(/Return to Patient List/i)).toBeTruthy();
    });

    // Debugging: Print when press is attempted
    console.log("Attempting to press Return to Patient List button...");

    // Press the button
    fireEvent.press(getByText(/Return to Patient List/i));

    // Wait for the function to be called
    await waitFor(() => {
        expect(mockSwitchPage).toHaveBeenCalledTimes(1);
    });

    expect(mockSwitchPage).toHaveBeenCalledWith("PatientList");
});

});

  


  