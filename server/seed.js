/**
 * ============================================
 * Script de Seed (Données initiales)
 * ============================================
 * 
 * Ce script crée les données de base nécessaires
 * pour démarrer l'application Doctime:
 * - Un compte admin par défaut
 * - Les spécialités médicales
 * - 2 médecins par spécialité (32 médecins)
 * - Un patient de démonstration
 * 
 * Exécuter avec: npm run seed
 * 
 * ATTENTION: Ce script supprime les données existantes
 * avant de recréer les données de base.
 */

require('dotenv').config();

// Forcer Node.js à utiliser les DNS Google (résout le blocage SRV sur certains réseaux)
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const mongoose = require('mongoose');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Speciality = require('./models/Speciality');

// ============================================
// Données des spécialités
// ============================================
const specialitiesData = [
  { name: 'Cardiologie', iconClass: 'fa-heart-pulse', description: 'Maladies du cœur et des vaisseaux' },
  { name: 'Dermatologie', iconClass: 'fa-hand-dots', description: 'Maladies de la peau' },
  { name: 'Diététique et Nutrition', iconClass: 'fa-apple-whole', description: 'Alimentation et nutrition' },
  { name: 'Endocrinologie', iconClass: 'fa-dna', description: 'Maladies hormonales' },
  { name: 'Gastro-entérologie', iconClass: 'fa-notes-medical', description: 'Maladies digestives' },
  { name: 'Gériatrie', iconClass: 'fa-person-walking-with-cane', description: 'Médecine des personnes âgées' },
  { name: 'Neurologie', iconClass: 'fa-brain', description: 'Maladies du système nerveux' },
  { name: 'Pédiatrie', iconClass: 'fa-child', description: 'Médecine des enfants' },
  { name: 'Dentiste', iconClass: 'fa-tooth', description: 'Soins dentaires' },
  { name: 'ORL', iconClass: 'fa-head-side-mask', description: 'Oreille, nez et gorge' },
  { name: 'Ophtalmologie', iconClass: 'fa-eye', description: 'Maladies des yeux' },
  { name: 'Pneumologie', iconClass: 'fa-lungs', description: 'Maladies respiratoires' },
  { name: 'Gynécologie', iconClass: 'fa-venus', description: 'Santé de la femme' },
  { name: 'Rhumatologie', iconClass: 'fa-bone', description: 'Maladies des articulations' },
  { name: 'Analyse médicale', iconClass: 'fa-syringe', description: 'Analyses et laboratoire' },
  { name: 'Médecine Générale', iconClass: 'fa-user-doctor', description: 'Médecine générale et familiale' }
];

// ============================================
// Données des médecins (2 par spécialité)
// ============================================
const doctorsData = [
  // --- Cardiologie ---
  {
    firstName: 'Ahmed', lastName: 'Ben Ali',
    email: 'dr.ahmed.benali@doctime.com', speciality: 'Cardiologie',
    photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400',
    bio: 'Cardiologue expérimenté avec 15 ans de pratique. Spécialiste en échocardiographie et cathétérisme cardiaque.',
    rating: 4.8, fee: 80, address: 'Rue de la Santé, Tunis', governorate: 'Tunis'
  },
  {
    firstName: 'Sami', lastName: 'Hammami',
    email: 'dr.sami.hammami@doctime.com', speciality: 'Cardiologie',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400',
    bio: 'Cardiologue interventionnel, expert en angioplastie coronaire et pose de stents.',
    rating: 4.7, fee: 90, address: 'Avenue Habib Bourguiba, Sfax', governorate: 'Sfax'
  },

  // --- Dermatologie ---
  {
    firstName: 'Amira', lastName: 'Chaabi',
    email: 'dr.amira.chaabi@doctime.com', speciality: 'Dermatologie',
    photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400',
    bio: 'Dermatologue spécialisée en dermatologie esthétique et traitement des maladies de peau.',
    rating: 4.9, fee: 70, address: 'Rue de Marseille, Tunis', governorate: 'Tunis'
  },
  {
    firstName: 'Yassine', lastName: 'Mrad',
    email: 'dr.yassine.mrad@doctime.com', speciality: 'Dermatologie',
    photo: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400',
    bio: 'Dermatologue expert en laser dermatologique et chirurgie cutanée.',
    rating: 4.6, fee: 75, address: 'Centre ville, Sousse', governorate: 'Sousse'
  },

  // --- Diététique et Nutrition ---
  {
    firstName: 'Leila', lastName: 'Bouzid',
    email: 'dr.leila.bouzid@doctime.com', speciality: 'Diététique et Nutrition',
    photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400',
    bio: 'Nutritionniste diplômée, spécialisée dans la prise en charge du diabète et de l\'obésité.',
    rating: 4.8, fee: 60, address: 'Avenue de la Liberté, Tunis', governorate: 'Tunis'
  },
  {
    firstName: 'Nabil', lastName: 'Ferchichi',
    email: 'dr.nabil.ferchichi@doctime.com', speciality: 'Diététique et Nutrition',
    photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400',
    bio: 'Diététicien spécialiste en nutrition sportive et rééquilibrage alimentaire.',
    rating: 4.5, fee: 55, address: 'Rue Ibn Khaldoun, Monastir', governorate: 'Monastir'
  },

  // --- Endocrinologie ---
  {
    firstName: 'Hana', lastName: 'Trabelsi',
    email: 'dr.hana.trabelsi@doctime.com', speciality: 'Endocrinologie',
    photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400',
    bio: 'Endocrinologue spécialisée dans le traitement du diabète et des maladies thyroïdiennes.',
    rating: 4.7, fee: 85, address: 'Rue de Palestine, Tunis', governorate: 'Tunis'
  },
  {
    firstName: 'Karim', lastName: 'Sassi',
    email: 'dr.karim.sassi@doctime.com', speciality: 'Endocrinologie',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400',
    bio: 'Endocrinologue expert en troubles métaboliques et maladies surrénaliennes.',
    rating: 4.6, fee: 80, address: 'Avenue Farhat Hached, Sfax', governorate: 'Sfax'
  },

  // --- Gastro-entérologie ---
  {
    firstName: 'Mohamed', lastName: 'Khelifi',
    email: 'dr.mohamed.khelifi@doctime.com', speciality: 'Gastro-entérologie',
    photo: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400',
    bio: 'Gastro-entérologue avec 12 ans d\'expérience en endoscopie digestive.',
    rating: 4.8, fee: 85, address: 'Rue Charles de Gaulle, Tunis', governorate: 'Tunis'
  },
  {
    firstName: 'Ines', lastName: 'Riahi',
    email: 'dr.ines.riahi@doctime.com', speciality: 'Gastro-entérologie',
    photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400',
    bio: 'Gastro-entérologue spécialisée en hépatologie et maladies inflammatoires de l\'intestin.',
    rating: 4.7, fee: 80, address: 'Centre ville, Bizerte', governorate: 'Bizerte'
  },

  // --- Gériatrie ---
  {
    firstName: 'Riadh', lastName: 'Bouaziz',
    email: 'dr.riadh.bouaziz@doctime.com', speciality: 'Gériatrie',
    photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400',
    bio: 'Gériatre spécialisé dans la prise en charge des personnes âgées et maladies dégénératives.',
    rating: 4.5, fee: 65, address: 'Rue de Rome, Tunis', governorate: 'Tunis'
  },
  {
    firstName: 'Salma', lastName: 'Mahjoub',
    email: 'dr.salma.mahjoub@doctime.com', speciality: 'Gériatrie',
    photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400',
    bio: 'Gériatre experte en Alzheimer et maladies neurodégénératives du sujet âgé.',
    rating: 4.6, fee: 70, address: 'Avenue de la République, Sousse', governorate: 'Sousse'
  },

  // --- Neurologie ---
  {
    firstName: 'Tarek', lastName: 'Jebali',
    email: 'dr.tarek.jebali@doctime.com', speciality: 'Neurologie',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400',
    bio: 'Neurologue spécialisé en épilepsie et maladies neuromusculaires.',
    rating: 4.9, fee: 90, address: 'Rue Alain Savary, Tunis', governorate: 'Tunis'
  },
  {
    firstName: 'Meriem', lastName: 'Haddad',
    email: 'dr.meriem.haddad@doctime.com', speciality: 'Neurologie',
    photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400',
    bio: 'Neurologue experte en sclérose en plaques et céphalées chroniques.',
    rating: 4.7, fee: 85, address: 'Centre Urbain Nord, Tunis', governorate: 'Tunis'
  },

  // --- Pédiatrie ---
  {
    firstName: 'Fatma', lastName: 'Gharbi',
    email: 'dr.fatma.gharbi@doctime.com', speciality: 'Pédiatrie',
    photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400',
    bio: 'Pédiatre spécialisée dans le suivi de la croissance et la vaccination des enfants.',
    rating: 4.9, fee: 60, address: 'Avenue Habib Bourguiba, Kasserine', governorate: 'Kasserine'
  },
  {
    firstName: 'Walid', lastName: 'Tlili',
    email: 'dr.walid.tlili@doctime.com', speciality: 'Pédiatrie',
    photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400',
    bio: 'Pédiatre néonatologue, spécialiste des prématurés et nouveau-nés.',
    rating: 4.8, fee: 65, address: 'Rue de Bizerte, Tunis', governorate: 'Tunis'
  },

  // --- Dentiste ---
  {
    firstName: 'Anis', lastName: 'Mejri',
    email: 'dr.anis.mejri@doctime.com', speciality: 'Dentiste',
    photo: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400',
    bio: 'Chirurgien-dentiste spécialisé en implantologie et esthétique dentaire.',
    rating: 4.7, fee: 70, address: 'Rue de Carthage, Tunis', governorate: 'Tunis'
  },
  {
    firstName: 'Rim', lastName: 'Barouni',
    email: 'dr.rim.barouni@doctime.com', speciality: 'Dentiste',
    photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400',
    bio: 'Dentiste spécialisée en orthodontie et soins pédodontiques.',
    rating: 4.8, fee: 65, address: 'Avenue Mohamed V, Sousse', governorate: 'Sousse'
  },

  // --- ORL ---
  {
    firstName: 'Nizar', lastName: 'Belhadj',
    email: 'dr.nizar.belhadj@doctime.com', speciality: 'ORL',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400',
    bio: 'ORL spécialisé en chirurgie des sinus et rhinoplastie fonctionnelle.',
    rating: 4.6, fee: 75, address: 'Rue de Hollande, Tunis', governorate: 'Tunis'
  },
  {
    firstName: 'Olfa', lastName: 'Dridi',
    email: 'dr.olfa.dridi@doctime.com', speciality: 'ORL',
    photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400',
    bio: 'ORL spécialisée en audiologie et troubles de l\'audition chez l\'enfant.',
    rating: 4.7, fee: 70, address: 'Centre ville, Monastir', governorate: 'Monastir'
  },

  // --- Ophtalmologie ---
  {
    firstName: 'Hatem', lastName: 'Saidi',
    email: 'dr.hatem.saidi@doctime.com', speciality: 'Ophtalmologie',
    photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400',
    bio: 'Ophtalmologue spécialisé en chirurgie de la cataracte et correction laser.',
    rating: 4.8, fee: 80, address: 'Rue du Lac, Tunis', governorate: 'Tunis'
  },
  {
    firstName: 'Sonia', lastName: 'Nouri',
    email: 'dr.sonia.nouri@doctime.com', speciality: 'Ophtalmologie',
    photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400',
    bio: 'Ophtalmologue experte en glaucome et dégénérescence maculaire.',
    rating: 4.7, fee: 75, address: 'Avenue Farhat Hached, Sfax', governorate: 'Sfax'
  },

  // --- Pneumologie ---
  {
    firstName: 'Moez', lastName: 'Chennoufi',
    email: 'dr.moez.chennoufi@doctime.com', speciality: 'Pneumologie',
    photo: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400',
    bio: 'Pneumologue spécialisé en asthme, BPCO et maladies respiratoires chroniques.',
    rating: 4.6, fee: 75, address: 'Rue de Marseille, Tunis', governorate: 'Tunis'
  },
  {
    firstName: 'Asma', lastName: 'Fourati',
    email: 'dr.asma.fourati@doctime.com', speciality: 'Pneumologie',
    photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400',
    bio: 'Pneumologue experte en apnée du sommeil et allergologie respiratoire.',
    rating: 4.7, fee: 70, address: 'Centre ville, Gabès', governorate: 'Gabès'
  },

  // --- Gynécologie ---
  {
    firstName: 'Samia', lastName: 'Ben Amor',
    email: 'dr.samia.benamor@doctime.com', speciality: 'Gynécologie',
    photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400',
    bio: 'Gynécologue-obstétricienne avec 18 ans d\'expérience en suivi de grossesse.',
    rating: 4.9, fee: 80, address: 'Rue Farabi, Tunis', governorate: 'Tunis'
  },
  {
    firstName: 'Hela', lastName: 'Mansouri',
    email: 'dr.hela.mansouri@doctime.com', speciality: 'Gynécologie',
    photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400',
    bio: 'Gynécologue spécialisée en fertilité et procréation médicalement assistée.',
    rating: 4.8, fee: 85, address: 'Avenue de la Corniche, Sousse', governorate: 'Sousse'
  },

  // --- Rhumatologie ---
  {
    firstName: 'Fathi', lastName: 'Zoghbi',
    email: 'dr.fathi.zoghbi@doctime.com', speciality: 'Rhumatologie',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400',
    bio: 'Rhumatologue expert en polyarthrite rhumatoïde et ostéoporose.',
    rating: 4.6, fee: 75, address: 'Rue de l\'Indépendance, Tunis', governorate: 'Tunis'
  },
  {
    firstName: 'Wafa', lastName: 'Gharbi',
    email: 'dr.wafa.gharbi@doctime.com', speciality: 'Rhumatologie',
    photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400',
    bio: 'Rhumatologue spécialisée en spondylarthrite et maladies auto-immunes.',
    rating: 4.7, fee: 70, address: 'Centre ville, Bizerte', governorate: 'Bizerte'
  },

  // --- Analyse médicale ---
  {
    firstName: 'Khaled', lastName: 'Oueslati',
    email: 'dr.khaled.oueslati@doctime.com', speciality: 'Analyse médicale',
    photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400',
    bio: 'Biologiste médical spécialisé en hématologie et biochimie clinique.',
    rating: 4.5, fee: 50, address: 'Rue du Lac Léman, Tunis', governorate: 'Tunis'
  },
  {
    firstName: 'Najoua', lastName: 'Sfar',
    email: 'dr.najoua.sfar@doctime.com', speciality: 'Analyse médicale',
    photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400',
    bio: 'Biologiste experte en microbiologie et parasitologie médicale.',
    rating: 4.6, fee: 45, address: 'Avenue de la République, Sfax', governorate: 'Sfax'
  },

  // --- Médecine Générale ---
  {
    firstName: 'Hichem', lastName: 'Laabidi',
    email: 'dr.hichem.laabidi@doctime.com', speciality: 'Médecine Générale',
    photo: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400',
    bio: 'Médecin généraliste avec 20 ans d\'expérience, consultations et suivi médical complet.',
    rating: 4.7, fee: 40, address: 'Rue Principale, Kasserine', governorate: 'Kasserine'
  },
  {
    firstName: 'Sarra', lastName: 'Zouari',
    email: 'dr.sarra.zouari@doctime.com', speciality: 'Médecine Générale',
    photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400',
    bio: 'Médecin généraliste, spécialisée en médecine préventive et bilan de santé.',
    rating: 4.8, fee: 40, address: 'Avenue Habib Bourguiba, Nabeul', governorate: 'Nabeul'
  }
];

// ============================================
// Fonction principale de seeding
// ============================================
const seedDB = async () => {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // --- 1. Créer les spécialités ---
    console.log('🌱 Création des spécialités...');
    await Speciality.deleteMany({});
    const specialities = await Speciality.insertMany(specialitiesData);
    console.log(`   ✅ ${specialities.length} spécialités créées`);

    // --- 2. Créer le compte admin ---
    console.log('🌱 Création du compte admin...');
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@doctime.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    await User.deleteMany({ role: 'admin' });
    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'Doctime',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      phone: '24446904'
    });
    console.log(`   ✅ Admin créé: ${admin.email}`);

    // --- 3. Créer les médecins (2 par spécialité) ---
    console.log('🌱 Création des médecins...');

    // Supprimer tous les médecins et utilisateurs médecins existants
    await Doctor.deleteMany({});
    await User.deleteMany({ role: 'doctor' });

    let doctorCount = 0;
    const doctorCredentials = [];

    for (const doc of doctorsData) {
      const speciality = specialities.find(s => s.name === doc.speciality);
      if (!speciality) {
        console.warn(`   ⚠️ Spécialité "${doc.speciality}" non trouvée, médecin ignoré.`);
        continue;
      }

      const user = await User.create({
        firstName: doc.firstName,
        lastName: doc.lastName,
        email: doc.email,
        password: 'doctor123',
        role: 'doctor',
        phone: `5${String(Math.floor(Math.random() * 10000000)).padStart(7, '0')}`
      });

      await Doctor.create({
        userId: user._id,
        specialityId: speciality._id,
        photoUrl: doc.photo,
        bio: doc.bio,
        rating: doc.rating,
        consultationFee: doc.fee,
        address: doc.address,
        governorate: doc.governorate,
        isAvailable: true,
        isValidated: true
      });

      doctorCount++;
    }
    console.log(`   ✅ ${doctorCount} médecins créés (2 par spécialité)`);

    // --- 4. Créer un patient de démonstration ---
    console.log('🌱 Création du patient de démonstration...');
    await User.deleteMany({ email: 'patient@test.com' });
    const patient = await User.create({
      firstName: 'Mohamed',
      lastName: 'Test',
      email: 'patient@test.com',
      password: 'patient123',
      role: 'patient',
      phone: '55000000'
    });
    console.log(`   ✅ Patient créé: ${patient.email} / patient123`);

    console.log('\n============================================');
    console.log('🎉 Seed terminé avec succès!');
    console.log('============================================');
    console.log('📧 Comptes de connexion:');
    console.log(`   Admin:   ${adminEmail} / ${adminPassword}`);
    console.log('   Médecins: [tous]@doctime.com / doctor123');
    console.log('   Patient: patient@test.com / patient123');
    console.log(`   Total: ${doctorCount} médecins dans ${specialities.length} spécialités`);
    console.log('============================================\n');

    // Fermer la connexion
    await mongoose.connection.close();
    process.exit(0);

  } catch (err) {
    console.error('❌ Erreur lors du seed:', err);
    process.exit(1);
  }
};

// Lancer le seed
seedDB();
