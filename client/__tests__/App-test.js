import React from "react";
import { render } from "@testing-library/react-native";
import { Platform } from "react-native";

import RegistrationForm from '../components/RegistrationForm'

jest.mock("react-native/Libraries/Utilities/Platform", () => ({
    OS: "web", // Default to web, override in tests
    select: (objs) => objs.web,
}));

describe("App displays correctly on different platforms", () => {
    const renderWithAuthProvider = () =>
      render(
        <RegistrationForm />
      );
  
    it("renders correctly on Web", () => {
      Platform.OS = "web";
      const { getByText } = renderWithAuthProvider();
      expect(getByText("Demographic Information")).toBeTruthy();
    });
  
    it("renders correctly on Mobile (Android)", () => {
      Platform.OS = "android";
      const { getByText } = renderWithAuthProvider();
      expect(getByText("Demographic Information")).toBeTruthy();
    });
  
    it("renders correctly on Mobile (iOS)", () => {
      Platform.OS = "ios";
      const { getByText } = renderWithAuthProvider();
      expect(getByText("Demographic Information")).toBeTruthy();
    });
  });
