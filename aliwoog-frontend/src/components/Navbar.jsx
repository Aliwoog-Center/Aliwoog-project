import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <nav className="nav-links">
          <a href="/#catalogue">Catalogue</a>
          <a href="/#contact">Contact</a>
          <Link to="/admin" className="btn btn-outline">
            Espace Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}