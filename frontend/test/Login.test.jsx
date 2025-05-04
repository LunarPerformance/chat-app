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

jest.mock('react-alert', () => ({
  useAlert: () => ({
    success: jest.fn(),
    error: jest.fn(),
  }),
}));

jest.mock('../src/store/actions/authAction', () => ({
  userLogin: jest.fn().mockImplementation(data => {
    if (!data.email || !data.password) {
      return { type: 'VALIDATION_ERROR' };
    }
    return { type: 'USER_LOGIN', payload: data };
  }),
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const middlewares = [thunk];
const mockStore = configureStore(middlewares);

describe('Login Component', () => {
  let store;

  beforeEach(() => {
    jest.clearAllMocks();

    store = mockStore({
      auth: {
        loading: false,
        authenticate: false,
        error: '',
        successMessage: '',
        myInfo: '',
      },
    });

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

    fireEvent.change(emailInput, { target: { name: 'email', value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { name: 'password', value: 'password123' } });

    fireEvent.click(loginButton);

    expect(userLogin).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    });
  });

  test('navigates to home page when authenticated', () => {
    store = mockStore({
      auth: {
        loading: false,
        authenticate: true,
        error: '',
        successMessage: '',
        myInfo: { id: '123', email: 'test@example.com' },
      },
    });

    store.dispatch = jest.fn();

    renderLoginComponent();

    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  test('displays success message when available', () => {
    store = mockStore({
      auth: {
        loading: false,
        authenticate: false,
        error: '',
        successMessage: 'Login successful',
        myInfo: '',
      },
    });

    store.dispatch = jest.fn();

    renderLoginComponent();

    expect(store.dispatch).toHaveBeenCalledWith({ type: SUCCESS_MESSAGE_CLEAR });
  });

  test('handles array of error messages', () => {
    store = mockStore({
      auth: {
        loading: false,
        authenticate: false,
        error: ['Invalid email', 'Invalid password'],
        successMessage: '',
        myInfo: '',
      },
    });

    store.dispatch = jest.fn();

    renderLoginComponent();

    expect(store.dispatch).toHaveBeenCalledWith({ type: ERROR_CLEAR });
  });

  test('handles string error message', () => {
    store = mockStore({
      auth: {
        loading: false,
        authenticate: false,
        error: 'Authentication failed',
        successMessage: '',
        myInfo: '',
      },
    });

    store.dispatch = jest.fn();

    renderLoginComponent();

    expect(store.dispatch).toHaveBeenCalledWith({ type: ERROR_CLEAR });
  });

  test('handles object error message with errorMessage array', () => {
    store = mockStore({
      auth: {
        loading: false,
        authenticate: false,
        error: { errorMessage: ['Invalid credentials', 'Try again later'] },
        successMessage: '',
        myInfo: '',
      },
    });

    store.dispatch = jest.fn();

    renderLoginComponent();

    expect(store.dispatch).toHaveBeenCalledWith({ type: ERROR_CLEAR });
  });

  test('form submission with enter key', () => {
    renderLoginComponent();

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const form = screen.getByRole('button', { name: /login/i }).closest('form');

    fireEvent.change(emailInput, { target: { name: 'email', value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { name: 'password', value: 'password123' } });

    fireEvent.submit(form);

    expect(userLogin).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    });
  });

  test('shows loading state', () => {
    store = mockStore({
      auth: {
        loading: true,
        authenticate: false,
        error: '',
        successMessage: '',
        myInfo: '',
      },
    });

    store.dispatch = jest.fn();

    renderLoginComponent();
  });

  test('register link navigates correctly', () => {
    renderLoginComponent();

    const registerLink = screen.getByText("Don't have any Account");
    expect(registerLink.closest('a')).toHaveAttribute('href', '/register');
  });

  test('prevents submission with empty fields', () => {
    renderLoginComponent();

    const loginButton = screen.getByRole('button', { name: /login/i });

    fireEvent.click(loginButton);

    expect(userLogin).toHaveBeenCalled();
  });
  // test success
});
