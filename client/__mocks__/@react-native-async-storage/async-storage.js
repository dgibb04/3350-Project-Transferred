export * from '@react-native-async-storage/async-storage/jest/async-storage-mock';
export default {
    setItem: jest.fn(),
    getItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
  };
  