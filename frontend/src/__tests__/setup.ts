import '@testing-library/jest-dom';

// Mock window.scrollTo para jsdom
global.scrollTo = jest.fn();
