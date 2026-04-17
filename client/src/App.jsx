import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Songs from './pages/Songs';
import Artists from './pages/Artists';
import Profile from './pages/Profile';
import SongDetail from './pages/SongDetail';
import Player from './components/Player';

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/songs" element={<Songs />} />
            <Route path="/songs/:id" element={<SongDetail />} />
            <Route path="/artists" element={<Artists />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
        <Player />
      </div>
    </Router>
  );
}

export default App;
