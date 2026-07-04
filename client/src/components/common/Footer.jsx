/**
 * ============================================
 * Composant Footer
 * ============================================
 * 
 * Pied de page avec les informations de Doctime,
 * les liens utiles et les réseaux sociaux.
 */

import { Box, Typography, Grid, Link as MuiLink } from '@mui/material';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Footer.css';

const Footer = () => {
  const { user } = useAuth();
  return (
    <footer className="footer">
      <div className="footer-content">
        {/* Logo et description */}
        <div className="footer-brand">
          <h3><span className="footer-heart">♥</span> Doctime</h3>
          <p className="footer-description">
            Plateforme de prise de rendez-vous médical en ligne.
            Trouvez et réservez vos rendez-vous avec les meilleurs
            médecins près de chez vous.
          </p>
        </div>

        {/* Colonnes de liens */}
        <div className="footer-columns">
          <div className="footer-col">
            <h4>Navigation</h4>
            <ul>
              <li><Link to="/">Accueil</Link></li>
              <li><Link to="/doctors">Médecins</Link></li>
              {!user && (
                <>
                  <li><Link to="/register">Inscription</Link></li>
                  <li><Link to="/login">Connexion</Link></li>
                </>
              )}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Mentions Légales</h4>
            <ul>
              <li><a href="#">Politique de confidentialité</a></li>
              <li><a href="#">Conditions d'utilisation</a></li>
              <li>INPDP Autorisation N° 19/02-4264</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Réseaux Sociaux</h4>
            <ul>
              <li><a href="#"><i className="fa-brands fa-facebook"></i> Facebook</a></li>
              <li><a href="#"><i className="fa-brands fa-instagram"></i> Instagram</a></li>
              <li><a href="#"><i className="fa-brands fa-youtube"></i> Youtube</a></li>
              <li><a href="#"><i className="fa-brands fa-linkedin"></i> LinkedIn</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact</h4>
            <ul>
              <li><i className="fa-solid fa-envelope"></i> support@doctime.com</li>
              <li><i className="fa-solid fa-phone"></i> +216 ********</li>
              <li><i className="fa-solid fa-location-dot"></i> Kasserine</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Doctime — Tous droits réservés</p>
      </div>
    </footer>
  );
};

export default Footer;
