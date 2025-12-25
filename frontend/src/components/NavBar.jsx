import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useUser } from "../utils/UserContext";

const NavBar = () => {
  const navigate = useNavigate();
  const { user, logout } = useUser();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/prijava");
    setIsOpen(false);
  };

  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto py-4 px-4">
        {/* Gornji red: logo + hamburger + desktop dugmad */}
        <div className="flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center justify-between w-full lg:w-auto">
            <Link
              to="/"
              className="text-customBlue font-bold italic whitespace-nowrap text-xl sm:text-2xl md:text-3xl"
              onClick={closeMenu}
            >
              Karte BL
            </Link>

            {/* Hamburger - samo na manjim ekranima */}
            <button
              className="lg:hidden ml-4 text-gray-700 focus:outline-none"
              onClick={() => setIsOpen((prev) => !prev)}
            >
              <i
                className={
                  isOpen ? "fas fa-times text-2xl" : "fas fa-bars text-2xl"
                }
              ></i>
            </button>
          </div>

          {/* Desktop meni (sredina) */}
          <div className="hidden lg:flex items-center space-x-4 text-gray-600">
            <Link to="/" className="flex items-center space-x-2 hover:text-gray-800">
              <i className="fa-solid fa-house"></i>
              <span>Početna</span>
            </Link>

            {(!user || user.role === "korisnik") && (
              <Link
                to="/kontakt"
                className="flex items-center space-x-2 hover:text-gray-800"
              >
                <i className="fas fa-phone"></i>
                <span>Kontaktirajte nas</span>
              </Link>
            )}

            <Link
              to="/info"
              className="flex items-center space-x-2 hover:text-gray-800"
            >
              <i className="fas fa-info"></i>
              <span>O nama</span>
            </Link>

            {user && (
              <Link
                to="/pregledPoruka"
                className="flex items-center space-x-2 hover:text-gray-800"
              >
                <i className="fas fa-envelope"></i>
                <span>Pregledaj poruke</span>
              </Link>
            )}

            {user && user.role === "organizator" && (
              <>
                <Link
                  to="/createEvent"
                  className="flex items-center space-x-2 hover:text-gray-800"
                >
                  <i className="fa-solid fa-calendar-plus"></i>
                  <span>Kreiraj događaj</span>
                </Link>

                <Link
                  to="/organizatorEvents"
                  className="flex items-center space-x-2 hover:text-gray-800"
                >
                  <i className="fas fa-calendar"></i>
                  <span>Vaši događaji</span>
                </Link>
              </>
            )}

            {user && user.role === "administrator" && (
              <Link
                to="/eventList"
                className="flex items-center space-x-2 hover:text-gray-800"
              >
                <i className="fas fa-calendar"></i>
                <span>Pregledaj događaje</span>
              </Link>
            )}

            {user &&
              (user.role === "administrator" || user.role === "organizator") && (
                <>
                  <Link
                    to="/stats"
                    className="flex items-center space-x-2 hover:text-gray-800"
                  >
                    <i className="fas fa-chart-bar"></i>
                    <span>Statistika</span>
                  </Link>

                  <Link
                    to="/zarada"
                    className="flex items-center space-x-2 hover:text-gray-800"
                  >
                    <i className="fas fa-coins"></i>
                    <span>Promet</span>
                  </Link>
                </>
              )}
          </div>

          {/* Desktop dugmad desno */}
          <div className="hidden lg:flex items-center space-x-4">
            {user ? (
              <>
                {user.role === "korisnik" && (
                  <Link to="/profil">
                    <button className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition">
                      <i className="fas fa-user"></i> Profil
                    </button>
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="bg-red-500 text-white px-4 py-2 rounded-full hover:bg-red-600 transition"
                >
                  Odjavi se
                </button>
              </>
            ) : (
              <Link to="/prijava">
                <button className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition">
                  <i className="fas fa-user"></i> Prijavi se
                </button>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile meni (ispod navbara) */}
        {isOpen && (
          <div className="lg:hidden mt-3 border-t pt-3">
            <div className="flex flex-col space-y-2 text-gray-700">
              <Link
                to="/"
                className="flex items-center space-x-2 hover:text-gray-900"
                onClick={closeMenu}
              >
                <i className="fa-solid fa-house"></i>
                <span>Početna</span>
              </Link>

              {(!user || user.role === "korisnik") && (
                <Link
                  to="/kontakt"
                  className="flex items-center space-x-2 hover:text-gray-900"
                  onClick={closeMenu}
                >
                  <i className="fas fa-phone"></i>
                  <span>Kontaktirajte nas</span>
                </Link>
              )}

              <Link
                to="/info"
                className="flex items-center space-x-2 hover:text-gray-900"
                onClick={closeMenu}
              >
                <i className="fas fa-info"></i>
                <span>O nama</span>
              </Link>

              {user && (
                <Link
                  to="/pregledPoruka"
                  className="flex items-center space-x-2 hover:text-gray-900"
                  onClick={closeMenu}
                >
                  <i className="fas fa-envelope"></i>
                  <span>Pregledaj poruke</span>
                </Link>
              )}

              {user && user.role === "organizator" && (
                <>
                  <Link
                    to="/createEvent"
                    className="flex items-center space-x-2 hover:text-gray-900"
                    onClick={closeMenu}
                  >
                    <i className="fa-solid fa-calendar-plus"></i>
                    <span>Kreiraj događaj</span>
                  </Link>

                  <Link
                    to="/organizatorEvents"
                    className="flex items-center space-x-2 hover:text-gray-900"
                    onClick={closeMenu}
                  >
                    <i className="fas fa-calendar"></i>
                    <span>Vaši događaji</span>
                  </Link>
                </>
              )}

              {user && user.role === "administrator" && (
                <Link
                  to="/eventList"
                  className="flex items-center space-x-2 hover:text-gray-900"
                  onClick={closeMenu}
                >
                  <i className="fas fa-calendar"></i>
                  <span>Pregledaj događaje</span>
                </Link>
              )}

              {user &&
                (user.role === "administrator" || user.role === "organizator") && (
                  <>
                    <Link
                      to="/stats"
                      className="flex items-center space-x-2 hover:text-gray-900"
                      onClick={closeMenu}
                    >
                      <i className="fas fa-chart-bar"></i>
                      <span>Statistika</span>
                    </Link>

                    <Link
                      to="/zarada"
                      className="flex items-center space-x-2 hover:text-gray-900"
                      onClick={closeMenu}
                    >
                      <i className="fas fa-coins"></i>
                      <span>Zarada</span>
                    </Link>
                  </>
                )}

              {/* Auth dugmad za mobilni meni */}
              <div className="pt-2 border-t mt-2">
                {user ? (
                  <div className="flex flex-col space-y-2">
                    {user.role === "korisnik" && (
                      <Link to="/profil" onClick={closeMenu}>
                        <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 transition">
                          <i className="fas fa-user"></i> Profil
                        </button>
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="w-full bg-red-500 text-white px-4 py-2 rounded-full hover:bg-red-600 transition"
                    >
                      Odjavi se
                    </button>
                  </div>
                ) : (
                  <Link to="/prijava" onClick={closeMenu}>
                    <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 transition">
                      <i className="fas fa-user"></i> Prijavi se
                    </button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
