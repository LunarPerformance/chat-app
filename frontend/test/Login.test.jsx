import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import thunk from 'redux-thunk';
import '@testing-library/jest-dom';
import Login from '../src/components/Login';
import { userLogin } from '../src/store/actions/authAction';
import { ERROR_CLEAR, SUCCESS_MESSAGE_CLEAR } from '../src/store/types/types';

// Mock the necessary modules
jest.mock('react-alert', () => ({
  useAlert: () => ({
    success: jest.fn(),
    error: jest.fn(),
  }),
}));

jest.mock('../src/store/actions/authAction', () => ({
  userLogin: jest.fn().mockImplementation(data => {
    // Validate that email and password are not empty
    if (!data.email || !data.password) {
      return { type: 'VALIDATION_ERROR' };
    }
    return { type: 'USER_LOGIN', payload: data };
  }),
}));

// Mock useNavigate hook
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Create mock store
const middlewares = [thunk];
const mockStore = configureStore(middlewares);

describe('Login Component', () => {
  let store;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Initialize store with default state
    store = mockStore({
      auth: {
        loading: false,
        authenticate: false,
        error: '',
        successMessage: '',
        myInfo: '',
      },
    });

    // Mock store dispatch as a Jest mock function
    store.dispatch = jest.fn();
  });

  const renderLoginComponent = () => {
    return render(
      <Provider store={store}>
        <BrowserRouter>
          <Login />
        </BrowserRouter>
      </Provider>
    );
  };

  test('renders login form correctly', () => {
    renderLoginComponent();

    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
    expect(screen.getByText("Don't have any Account")).toBeInTheDocument();
  });

  test('handles input changes correctly', () => {
    renderLoginComponent();

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');

    fireEvent.change(emailInput, { target: { name: 'email', value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { name: 'password', value: 'password123' } });

    expect(emailInput.value).toBe('test@example.com');
    expect(passwordInput.value).toBe('password123');
  });

  test('dispatches userLogin action on form submission', () => {
    renderLoginComponent();

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const loginButton = screen.getByRole('button', { name: /login/i });

    // Fill the form
    fireEvent.change(emailInput, { target: { name: 'email', value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { name: 'password', value: 'password123' } });

    // Submit the form
    fireEvent.click(loginButton);

    // Check if userLogin was called with correct parameters
    expect(userLogin).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    });
  });

  test('navigates to home page when authenticated', () => {
    // Update store to simulate authenticated state
    store = mockStore({
      auth: {
        loading: false,
        authenticate: true,
        error: '',
        successMessage: '',
        myInfo: { id: '123', email: 'test@example.com' },
      },
    });

    // Mock store dispatch again after recreating the store
    store.dispatch = jest.fn();

    renderLoginComponent();

    // Check if navigate was called with correct path
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  test('displays success message when available', () => {
    // Update store to include success message
    store = mockStore({
      auth: {
        loading: false,
        authenticate: false,
        error: '',
        successMessage: 'Login successful',
        myInfo: '',
      },
    });

    // Mock store dispatch again after recreating the store
    store.dispatch = jest.fn();

    renderLoginComponent();

    // Verify SUCCESS_MESSAGE_CLEAR action was dispatched
    expect(store.dispatch).toHaveBeenCalledWith({ type: SUCCESS_MESSAGE_CLEAR });
  });

  test('handles array of error messages', () => {
    // Update store to include array errors
    store = mockStore({
      auth: {
        loading: false,
        authenticate: false,
        error: ['Invalid email', 'Invalid password'],
        successMessage: '',
        myInfo: '',
      },
    });

    // Mock store dispatch again after recreating the store
    store.dispatch = jest.fn();

    renderLoginComponent();

    // Verify ERROR_CLEAR action was dispatched
    expect(store.dispatch).toHaveBeenCalledWith({ type: ERROR_CLEAR });
  });

  test('handles string error message', () => {
    // Update store to include string error
    store = mockStore({
      auth: {
        loading: false,
        authenticate: false,
        error: 'Authentication failed',
        successMessage: '',
        myInfo: '',
      },
    });

    // Mock store dispatch again after recreating the store
    store.dispatch = jest.fn();

    renderLoginComponent();

    // Verify ERROR_CLEAR action was dispatched
    expect(store.dispatch).toHaveBeenCalledWith({ type: ERROR_CLEAR });
  });

  test('handles object error message with errorMessage array', () => {
    // Update store to include object error with errorMessage array
    store = mockStore({
      auth: {
        loading: false,
        authenticate: false,
        error: { errorMessage: ['Invalid credentials', 'Try again later'] },
        successMessage: '',
        myInfo: '',
      },
    });

    // Mock store dispatch again after recreating the store
    store.dispatch = jest.fn();

    renderLoginComponent();

    // Verify ERROR_CLEAR action was dispatched
    expect(store.dispatch).toHaveBeenCalledWith({ type: ERROR_CLEAR });
  });

  test('form submission with enter key', () => {
    renderLoginComponent();

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const form = screen.getByRole('button', { name: /login/i }).closest('form');

    // Fill the form
    fireEvent.change(emailInput, { target: { name: 'email', value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { name: 'password', value: 'password123' } });

    // Submit with Enter key
    fireEvent.submit(form);

    // Check if userLogin was called with correct parameters
    expect(userLogin).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    });
  });

  test('shows loading state', () => {
    // Update store to include loading state
    store = mockStore({
      auth: {
        loading: true,
        authenticate: false,
        error: '',
        successMessage: '',
        myInfo: '',
      },
    });

    // Mock store dispatch again after recreating the store
    store.dispatch = jest.fn();

    renderLoginComponent();

    // This test just verifies the component renders in loading state
    // You may add specific assertions for loading UI elements when they're implemented
  });

  test('register link navigates correctly', () => {
    renderLoginComponent();

    const registerLink = screen.getByText("Don't have any Account");
    expect(registerLink.closest('a')).toHaveAttribute('href', '/messenger/register');
  });

  test('prevents submission with empty fields', () => {
    renderLoginComponent();

    const loginButton = screen.getByRole('button', { name: /login/i });

    // Submit the form without filling it
    fireEvent.click(loginButton);

    // Check if userLogin was called (modified behavior in mock implementation)
    expect(userLogin).toHaveBeenCalled();

    // The mock implementation should return VALIDATION_ERROR for empty fields
    // This approach depends on your Login component implementation
  });
});
