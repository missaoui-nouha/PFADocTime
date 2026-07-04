/**
 * ============================================
 * Page d'accueil (HomePage)
 * ============================================
 * 
 * Page principale visible par les visiteurs.
 * Contient:
 * - Section héro avec image et accroche
 * - Barre de recherche de médecins
 * - Section "Comment ça marche"
 * - Carrousel des spécialités
 * - Section FAQ
 */

import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, TextField, MenuItem } from '@mui/material';
import api from '../api/axios';
import './HomePage.css';

const HomePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  // Données chargées depuis l'API
  const [specialities, setSpecialities] = useState([]);
  // Champs de recherche
  const [searchName, setSearchName] = useState('');
  const [searchSpeciality, setSearchSpeciality] = useState('');
  // Réf pour le carrousel
  const carouselRef = useRef(null);

  // Charger les spécialités au montage du composant
  useEffect(() => {
    const loadSpecialities = async () => {
      try {
        const res = await api.get('/specialities');
        setSpecialities(res.data);
      } catch (err) {
        console.error('Erreur chargement spécialités:', err);
      }
    };
    loadSpecialities();
  }, []);

  // Gestion du scroll du carrousel
  const scrollCarousel = (direction) => {
    if (carouselRef.current) {
      const amount = direction === 'left' ? -350 : 350;
      carouselRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  // Recherche de médecins
  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchName) params.set('search', searchName);
    if (searchSpeciality) params.set('speciality', searchSpeciality);
    navigate(`/doctors?${params.toString()}`);
  };

  // Icônes par défaut pour les spécialités
  const getIcon = (iconClass) => {
    return iconClass ? `fa-solid ${iconClass}` : 'fa-solid fa-stethoscope';
  };

  return (
    <main className="home-page">
      {/* ============================================
          SECTION HÉRO
          ============================================ */}
      <section className="hero-section">
        <div className="hero-content">
          {/* Texte d'accroche */}
          <div className="hero-text">
            <h1 className="hero-title">
              Plateforme de <span>Prise de Rendez-vous Médical</span>
            </h1>
            <p className="hero-subtitle">
              Découvrez et réservez vos rendez-vous avec les meilleurs
              médecins près de chez vous. Simple, rapide et sécurisé.
            </p>
            <div className="hero-buttons">
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/doctors')}
                className="hero-btn-primary"
              >
                Trouver un médecin
              </Button>
              {!user && (
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => navigate('/register')}
                  className="hero-btn-secondary"
                >
                  Créer un compte
                </Button>
              )}
            </div>
          </div>

          {/* Image du médecin */}
          <div className="hero-image">
            <img
              src="/assets/doctor-woman.png"
              alt="Femme médecin"
            />
          </div>
        </div>

        {/* Barre de recherche */}
        <div className="search-container glass-card">
          <div className="search-field">
            <label>Chercher un médecin</label>
            <div className="search-input-wrapper">
              <i className="fa-solid fa-user-doctor"></i>
              <input
                type="text"
                placeholder="Nom du médecin..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
            </div>
          </div>

          <div className="search-field">
            <label>Spécialité</label>
            <div className="search-input-wrapper">
              <i className="fa-solid fa-stethoscope"></i>
              <select
                value={searchSpeciality}
                onChange={(e) => setSearchSpeciality(e.target.value)}
              >
                <option value="">Toutes les spécialités</option>
                {specialities.map((s) => (
                  <option key={s._id} value={s._id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="search-field search-btn-field">
            <button className="search-button" onClick={handleSearch}>
              <i className="fa-solid fa-magnifying-glass"></i>
            </button>
          </div>
        </div>
      </section>

      {/* ============================================
          SECTION COMMENT ÇA MARCHE
          ============================================ */}
      <section className="how-section">
        <div className="how-content">
          <div className="how-image">
            <img
              src="https://images.pexels.com/photos/1024403/pexels-photo-1024403.jpeg?auto=compress&cs=tinysrgb&w=600"
              alt="Utiliser la plateforme"
            />
          </div>
          <div className="how-steps">
            <h2 className="section-title">
              Comment fonctionne <span>Doctime ?</span>
            </h2>

            <div className="step">
              <div className="step-number">1</div>
              <div className="step-text">
                <h3>Trouvez votre professionnel de santé</h3>
                <p>Recherchez un médecin ou un spécialiste selon vos besoins.</p>
              </div>
            </div>

            <div className="step">
              <div className="step-number">2</div>
              <div className="step-text">
                <h3>Réservez votre rendez-vous en ligne</h3>
                <p>Accédez au calendrier en temps réel et choisissez l'horaire qui vous convient.</p>
              </div>
            </div>

            <div className="step">
              <div className="step-number">3</div>
              <div className="step-text">
                <h3>Recevez une confirmation et un rappel</h3>
                <p>Une notification vous confirme votre rendez-vous pour ne rien oublier !</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          SECTION SPÉCIALITÉS (CARROUSEL)
          ============================================ */}
      <section className="specialities-section">
        <h2 className="section-title center">
          Spécialité ou <span>compétence du médecin</span>
        </h2>
        <p className="section-subtitle">
          Découvrez et réservez vos rendez-vous avec les meilleurs médecins.
        </p>

        <div className="carousel-wrapper">
          <button
            className="carousel-arrow left"
            onClick={() => scrollCarousel('left')}
          >
            <i className="fa-solid fa-chevron-left"></i>
          </button>

          <div className="carousel-track" ref={carouselRef}>
            {specialities.map((spec) => (
              <Link
                key={spec._id}
                to={`/doctors?speciality=${spec._id}`}
                className="specialty-card"
              >
                <div className="specialty-icon">
                  <i className={getIcon(spec.iconClass)}></i>
                </div>
                <p>{spec.name}</p>
              </Link>
            ))}
          </div>

          <button
            className="carousel-arrow right"
            onClick={() => scrollCarousel('right')}
          >
            <i className="fa-solid fa-chevron-right"></i>
          </button>
        </div>
      </section>

      {/* ============================================
          SECTION FAQ
          ============================================ */}
      <section className="faq-section">
        <h2 className="section-title center faq-title">FAQ</h2>
        <div className="faq-container">
          {[
            'Comment puis-je prendre rendez-vous avec un médecin ?',
            'Dois-je créer un compte pour réserver un rendez-vous ?',
            'Puis-je annuler ou modifier mon rendez-vous ?',
            'Comment fonctionne le paiement ?'
          ].map((question, index) => (
            <div key={index} className="faq-item">
              <h3>
                {question}
                <i className="fa-solid fa-plus"></i>
              </h3>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};

export default HomePage;
