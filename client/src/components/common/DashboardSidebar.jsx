/**
 * ============================================
 * Composant DashboardSidebar (Barre latérale)
 * ============================================
 * 
 * Barre latérale réutilisable pour tous les dashboards.
 * Affiche les liens de navigation selon le rôle de l'utilisateur.
 * 
 * Props:
 *   - menuItems: tableau d'objets {label, icon, path}
 *   - title: titre affiché en haut
 */

import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './DashboardSidebar.css';

const DashboardSidebar = ({ menuItems = [], title = 'Dashboard' }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  }; 

  return (
    <aside className="dashboard-sidebar">
      {/* En-tête du sidebar */}
      <div className="sidebar-header">
        <i className="fa-solid fa-house-medical"></i>
        <h3>{title}</h3>
      </div>

      {/* Info utilisateur */}
      <div className="sidebar-user">
        <div className="sidebar-avatar">
          {user?.firstName?.[0]?.toUpperCase()}
        </div>
        <div className="sidebar-user-info">
          <span className="sidebar-user-name">
            {user?.firstName} {user?.lastName}
          </span>
          <span className="sidebar-user-role">{user?.role}</span>
        </div>
      </div>

      {/* Menu de navigation */}
      <nav className="sidebar-nav">
        <ul>
          {menuItems.map((item, index) => (
            <li key={index}>
              <NavLink
                to={item.path}
                end={item.exact}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <i className={item.icon}></i>
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bouton retour au site */}
      <div className="sidebar-footer">
        <NavLink to="/" className="sidebar-link">
          <i className="fa-solid fa-globe"></i>
          <span>Retour à l'accueil</span>
        </NavLink>
        <button className="sidebar-link logout-btn" onClick={handleLogout}>
          <i className="fa-solid fa-arrow-right-from-bracket"></i>
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
};

export default DashboardSidebar;
