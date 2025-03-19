import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import FormGenerator from "../components/FormGenerator";
import SpeechRecognition from "react-speech-recognition";
import Voice from "@react-native-voice/voice";

jest.mock("react-speech-recognition", () => ({
  useSpeechRecognition: jest.fn(() => ({
    transcript: "",
    listening: false,
    resetTranscript: jest.fn(),
    startListening: jest.fn(),
    stopListening: jest.fn(),
  })),
  startListening: jest.fn(),
  stopListening: jest.fn(),
  browserSupportsSpeechRecognition: jest.fn(() => true),
}));

jest.mock("@react-native-voice/voice", () => ({
  start: jest.fn(),
  stop: jest.fn(),
  onSpeechResults: jest.fn(),
}));

describe("FormGenerator Speech Recognition", () => {
  const mockQuestions = {
    name: { questionText: "Enter your name", type: "string", required: true },
    email: { questionText: "Enter your email", type: "email", required: true },
  };

  const mockOnSubmit = jest.fn();

  it("starts speech recognition when mic button is clicked (Web)", async () => {
    const { getByText } = render(
      <FormGenerator questions={mockQuestions} onSubmit={mockOnSubmit} />
    );

    const micButton = getByText("🎤");
    fireEvent.press(micButton);

    expect(SpeechRecognition.startListening).toHaveBeenCalledTimes(1);
  });

  it("stops speech recognition when mic button is clicked again (Web)", async () => {
    const { getByText } = render(
      <FormGenerator questions={mockQuestions} onSubmit={mockOnSubmit} />
    );

    const micButton = getByText("🎤");
    fireEvent.press(micButton); // Start recording
    fireEvent.press(micButton); // Stop recording

    expect(SpeechRecognition.stopListening).toHaveBeenCalledTimes(1);
  });

  it("updates the correct field with speech transcript (Web)", async () => {
    SpeechRecognition.useSpeechRecognition.mockReturnValueOnce({
      transcript: "John Doe",
      listening: false,
    });

    const { getByText, getByPlaceholderText } = render(
      <FormGenerator questions={mockQuestions} onSubmit={mockOnSubmit} />
    );

    fireEvent.press(getByText("🎤"));

    await waitFor(() => {
      expect(getByPlaceholderText("Enter your name").props.value).toBe(
        "John Doe"
      );
    });
  });

  it("clears previous input when starting a new recording (Web)", async () => {
    SpeechRecognition.useSpeechRecognition.mockReturnValueOnce({
      transcript: "Previous Text",
      listening: false,
    });

    const { getByText, getByPlaceholderText } = render(
      <FormGenerator questions={mockQuestions} onSubmit={mockOnSubmit} />
    );

    fireEvent.press(getByText("🎤"));

    await waitFor(() => {
      expect(getByPlaceholderText("Enter your name").props.value).toBe(
        "Previous Text"
      );
    });

    SpeechRecognition.useSpeechRecognition.mockReturnValueOnce({
      transcript: "New Text",
      listening: false,
    });

    fireEvent.press(getByText("🎤")); // Start recording again

    await waitFor(() => {
      expect(getByPlaceholderText("Enter your name").props.value).toBe(
        "New Text"
      );
    });
  });

  it("starts speech recognition when mic button is clicked (Mobile)", async () => {
    const { getByText } = render(
      <FormGenerator questions={mockQuestions} onSubmit={mockOnSubmit} />
    );

    const micButton = getByText("🎤");
    fireEvent.press(micButton);

    expect(Voice.start).toHaveBeenCalledWith("en-US");
  });

  it("stops speech recognition when mic button is clicked again (Mobile)", async () => {
    const { getByText } = render(
      <FormGenerator questions={mockQuestions} onSubmit={mockOnSubmit} />
    );

    const micButton = getByText("🎤");
    fireEvent.press(micButton); // Start recording
    fireEvent.press(micButton); // Stop recording

    expect(Voice.stop).toHaveBeenCalledTimes(1);
  });

  it("updates the correct field with speech transcript (Mobile)", async () => {
    Voice.onSpeechResults.mockImplementationOnce((callback) => {
      callback({ value: ["Mobile Input"] });
    });

    const { getByText, getByPlaceholderText } = render(
      <FormGenerator questions={mockQuestions} onSubmit={mockOnSubmit} />
    );

    fireEvent.press(getByText("🎤"));

    await waitFor(() => {
      expect(getByPlaceholderText("Enter your name").props.value).toBe(
        "Mobile Input"
      );
    });
  });

  it("ensures only one mic button is active at a time", async () => {
    const { getAllByText } = render(
      <FormGenerator questions={mockQuestions} onSubmit={mockOnSubmit} />
    );

    const micButtons = getAllByText("🎤");
    fireEvent.press(micButtons[0]); // Start recording for name
    fireEvent.press(micButtons[1]); // Start recording for email

    await waitFor(() => {
      expect(SpeechRecognition.stopListening).toHaveBeenCalledTimes(1); // First mic stops when second starts
    });
  });
});
