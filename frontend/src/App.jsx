import { Route, Routes, BrowserRouter } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import Messenger from './components/Messenger';
import ProtectRoute from './components/ProtectRoute';
function App() {
  console.log(import.meta.env.VITE_IMAGE_PATH);
  console.log(import.meta.env.VITE_URL);
  return (
    <>
      <div>
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={
                <ProtectRoute>
                  <Messenger />
                </ProtectRoute>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Routes>
        </BrowserRouter>
      </div>
    </>
  );
}

export default App;
