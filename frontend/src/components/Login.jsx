import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { userLogin } from '../store/actions/authAction';
import { useAlert } from 'react-alert';
import { ERROR_CLEAR, SUCCESS_MESSAGE_CLEAR } from '../store/types/types';
const Login = () => {
  const alert = useAlert();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, authenticate, error, successMessage, myInfo } = useSelector(state => state.auth);
  const [state, setState] = useState({
    email: '',
    password: '',
  });

  const inputHandle = e => {
    setState({
      ...state,
      [e.target.name]: e.target.value,
    });
  };
  const login = e => {
    e.preventDefault();
    dispatch(userLogin(state));
  };

  useEffect(() => {
    if (authenticate) {
      navigate('/');
    }
    if (successMessage) {
      alert.success(successMessage);
      dispatch({ type: SUCCESS_MESSAGE_CLEAR });
    }
    if (error) {
      if (Array.isArray(error)) {
        error.forEach(err => alert.error(err));
      } else if (typeof error === 'string') {
        alert.error(error);
      } else if (typeof error === 'object') {
        if (error.errorMessage && Array.isArray(error.errorMessage)) {
          error.errorMessage.forEach(err => alert.error(err));
        } else {
          alert.error(JSON.stringify(error));
        }
      }
      dispatch({ type: ERROR_CLEAR });
    }
  });
  return (
    <>
      <div className="register">
        <div className="card">
          <div className="card-header">
            <h3>Login</h3>
          </div>

          <div className="card-body">
            <form onSubmit={login}>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  onChange={inputHandle}
                  name="email"
                  value={state.email}
                  className="form-control"
                  placeholder="Email"
                  id="email"
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  onChange={inputHandle}
                  name="password"
                  value={state.password}
                  className="form-control"
                  placeholder="Password"
                  id="password"
                />
              </div>

              <div className="form-group">
                <input type="submit" value="login" className="btn" />
              </div>

              <div className="form-group">
                <span>
                  <Link to="/register"> Don't have any Account </Link>
                </span>
              </div>
            </form>
          </div>
        </div>
        {/* <Footer /> */}
      </div>
      <div className="footer">
        <h3>
          <b>RTLUNAR APP</b>
        </h3>
        <span>
          Call <b>🇻🇳(+84) 946776036 </b> for account access
        </span>
        <h5>© 2025 RTLunar Chat App</h5>
      </div>
    </>
  );
};

export default Login;
