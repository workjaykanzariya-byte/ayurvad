const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seeding...');

  // 1. Create default Admin
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.admin.upsert({
    where: { email: 'admin@ayurvade.com' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@ayurvade.com',
      passwordHash: adminPasswordHash,
      role: 'SUPER_ADMIN',
    },
  });
  console.log('Admin seeded:', admin.email);

  // 2. Create default Customer User
  const userPasswordHash = await bcrypt.hash('customer123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: {},
    create: {
      email: 'customer@example.com',
      phone: '+919876543210',
      name: 'Rahul Sharma',
      passwordHash: userPasswordHash,
      loyaltyPoints: 120,
    },
  });
  console.log('Customer User seeded:', user.email);

  // Seed default Address for Customer
  const address = await prisma.address.create({
    data: {
      userId: user.id,
      recipientName: 'Rahul Sharma',
      phone: '+919876543210',
      street: 'Flat 402, Green Meadows, Sector 15',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400001',
      country: 'India',
      isDefault: true,
    },
  });
  console.log('Default address seeded for Customer');

  // 3. Create Categories
  // Dual taxonomy: type: "CONDITION" or "FORMULATION"
  const formulationCategoriesData = [
    { name: 'Tablet', slug: 'tablet', type: 'FORMULATION', description: 'Pressed solid herbal formulations' },
    { name: 'Capsule', slug: 'capsule', type: 'FORMULATION', description: 'Gelatin/Veggie-shelled powder capsules' },
    { name: 'Syrup', slug: 'syrup', type: 'FORMULATION', description: 'Liquid sweet herbal decocations' },
    { name: 'Juice', slug: 'juice', type: 'FORMULATION', description: 'Cold-pressed raw herbal juices' },
    { name: 'Oil/Tailam', slug: 'oil-tailam', type: 'FORMULATION', description: 'Medicated herbal oils' },
    { name: 'Churna', slug: 'churna', type: 'FORMULATION', description: 'Finely powdered herbal blends' },
    { name: 'Kashayam', slug: 'kashayam', type: 'FORMULATION', description: 'Herbal decoctions, highly concentrated' },
    { name: 'Lehyam', slug: 'lehyam', type: 'FORMULATION', description: 'Semi-solid herbal jams/pastes' },
    { name: 'Bhasma', slug: 'bhasma', type: 'FORMULATION', description: 'Calcinated herbal-mineral powders' },
    { name: 'Arishtam/Asava', slug: 'arishtam-asava', type: 'FORMULATION', description: 'Naturally fermented liquid preparations' },
    { name: 'Spray', slug: 'spray', type: 'FORMULATION', description: 'External spray application' },
    { name: 'Powder Sachet', slug: 'powder-sachet', type: 'FORMULATION', description: 'Single-use powder drinks' },
    { name: 'Effervescent', slug: 'effervescent', type: 'FORMULATION', description: 'Water-soluble fizzy tabs' },
  ];

  const conditionCategoriesData = [
    { name: 'Weight Loss', slug: 'weight-loss', type: 'CONDITION', description: 'Natural fat burners and metabolic boosters' },
    { name: 'Liver Care', slug: 'liver-care', type: 'CONDITION', description: 'Detoxifying and protective liver formulas' },
    { name: 'Piles Relief', slug: 'piles-relief', type: 'CONDITION', description: 'Soothing formulas for hemorrhoids and constipation' },
    { name: 'Sexual Wellness', slug: 'sexual-wellness', type: 'CONDITION', description: 'Vitality, stamina, and reproductive health' },
    { name: 'Immunity', slug: 'immunity', type: 'CONDITION', description: 'Daily wellness and defence boosters' },
    { name: 'Hair & Skin', slug: 'hair-skin', type: 'CONDITION', description: 'Nourishing oils, serums, and blood purifiers' },
    { name: 'Hangover Relief', slug: 'hangover-relief', type: 'CONDITION', description: 'Morning-after liver shielding formulas' },
    { name: 'Diabetes Care', slug: 'diabetes-care', type: 'CONDITION', description: 'Natural blood glucose regulators' },
    { name: 'Joint Care', slug: 'joint-care', type: 'CONDITION', description: 'Lubricating pain-relief formulas for bones and joints' },
  ];

  const categories = {};

  for (const cat of [...formulationCategoriesData, ...conditionCategoriesData]) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categories[cat.slug] = created;
  }
  console.log('Categories seeded.');

  // 4. Create Doctors
  const doctorsData = [
    {
      name: 'Dr. Vasudevan Namboothiri',
      photo: '/uploads/doctor_vasudevan.jpg',
      degrees: 'BAMS, MD (Ayurveda)',
      yearsOfExperience: 25,
      languages: JSON.stringify(['English', 'Hindi', 'Malayalam']),
      specializations: JSON.stringify(['Panchakarma', 'Chronic Arthritis', 'Lifestyle Disorders']),
      bio: 'Dr. Vasudevan has over two decades of clinical experience in classical Kerala Ayurveda, specializing in detoxification and neuromuscular rehabilitation.',
    },
    {
      name: 'Dr. Ananya Ray',
      photo: '/uploads/doctor_ananya.jpg',
      degrees: 'BAMS, MS (Shalya Tantra)',
      yearsOfExperience: 12,
      languages: JSON.stringify(['English', 'Bengali', 'Hindi']),
      specializations: JSON.stringify(['Piles & Fistula Relief', 'Digestive Disorders']),
      bio: 'Dr. Ananya combines classical surgical knowledge of Ayurveda with modern nutrition to provide comprehensive digestive and ano-rectal therapies.',
    },
    {
      name: 'Dr. Vikramaditya Gupta',
      photo: '/uploads/doctor_vikram.jpg',
      degrees: 'BAMS',
      yearsOfExperience: 8,
      languages: JSON.stringify(['English', 'Hindi']),
      specializations: JSON.stringify(['Stress Management', 'Immunity Boosters', 'Wellness Guidance']),
      bio: 'Dr. Vikramaditya leads D2C formulation development, bridging the gap between classical shastras and convenient modern formats.',
    },
  ];

  const doctors = [];
  for (const doc of doctorsData) {
    const created = await prisma.doctor.create({ data: doc });
    doctors.push(created);
  }
  console.log('Doctors seeded.');

  // 5. Create Testimonials
  const testimonialsData = [
    { customerName: 'Sanjay Dutt', location: 'Pune', quote: 'Kumkumadi Tailam has reduced my acne scars completely. Skin feels clean and glowing.', rating: 5, moderationStatus: 'APPROVED' },
    { customerName: 'Aishwarya Nair', location: 'Kochi', quote: 'The Chyawanprash Lehyam is outstanding. Tastes authentic, and my seasonal coughs have gone down.', rating: 5, moderationStatus: 'APPROVED' },
    { customerName: 'Ramesh Patel', location: 'Ahmedabad', quote: 'Diabetes Care Juice keeps my sugar levels in check. Highly recommended for daily use.', rating: 4, moderationStatus: 'APPROVED' },
    { customerName: 'Preeti Deshmukh', location: 'Nagpur', quote: 'Shilajit Capsules have really boosted my husband\'s energy levels during workouts.', rating: 5, moderationStatus: 'APPROVED' },
    { customerName: 'Vikram Grover', location: 'Delhi', quote: 'Liver Care Syrup has worked wonders for my fatty liver symptoms. Great taste as well.', rating: 4, moderationStatus: 'APPROVED' },
    { customerName: 'Priya Sen', location: 'Kolkata', quote: 'Bhringraj hair oil smells great and has reduced hair fall within 3 weeks!', rating: 5, moderationStatus: 'APPROVED' },
    { customerName: 'Manish Malhotra', location: 'Mumbai', quote: 'Piles Relief Spray gives instant cooling. Super easy to carry and apply.', rating: 5, moderationStatus: 'APPROVED' },
    { customerName: 'Anil Kumble', location: 'Bangalore', quote: 'Joint Care tablets have improved my morning stiffness. Playing tennis is fun again.', rating: 4, moderationStatus: 'APPROVED' },
    { customerName: 'Divya Bhatia', location: 'Gurugram', quote: 'Weight Loss capsules combined with exercise helped me drop 4 kgs in 2 months.', rating: 5, moderationStatus: 'APPROVED' },
    { customerName: 'Karan Johar', location: 'Mumbai', quote: 'Hangover Relief Sachets work perfectly after weekend get-togethers. Wake up fresh.', rating: 5, moderationStatus: 'APPROVED' },
  ];

  for (const test of testimonialsData) {
    await prisma.testimonial.create({ data: test });
  }
  console.log('Testimonials seeded.');

  // 6. Create Products (~40 products)
  const baseProducts = [
    {
      name: 'Classical Triphala Churna',
      slug: 'classical-triphala-churna',
      shortDescription: 'Time-tested formula for digestion, colon cleanse, and bowel health.',
      longDescription: 'Triphala is a classical Ayurvedic formulation composed of three potent fruits: Amalaki, Bibhitaki, and Haritaki. Together, they act as a gentle laxative, support colon health, remove toxins (Ama), and promote digestion and general wellness. Excellent for gas, acidity, and chronic bloating.',
      benefitTags: ['Immunity', 'Liver Care'],
      formulationSlug: 'churna',
      conditionSlugs: ['liver-care'],
      isClassical: true,
      classicalReferenceText: 'As per Charaka Samhita',
      composition: ['Amalaki (Emblica officinalis) - 33.3%', 'Bibhitaki (Terminalia bellirica) - 33.3%', 'Haritaki (Terminalia chebula) - 33.3%'],
      indications: ['Constipation', 'Indigestion', 'Flatulence', 'Eye Fatigue'],
      dosageInstructions: 'Take 1/2 to 1 teaspoon (3-6g) with warm water at bedtime, or as directed by a physician.',
      routeOfAdministration: 'Oral',
      contraindicationsPrecautions: 'Not recommended for pregnant ladies or during active diarrhea.',
      storageInstructions: 'Store in a cool, dry place away from moisture.',
      shelfLifeMonths: 36,
      mrp: 180,
      salePrice: 150,
      taxClass: 'GST_5',
      sku: 'AY-TRIP-CHUR-100',
      stockQuantity: 150,
      images: ['/uploads/triphala_churna_1.jpg', '/uploads/triphala_churna_2.jpg'],
      isBestSeller: true,
      manufacturerDetails: 'Ayurvade Classical Pharmacy, Kerala',
      licenseNumber: 'DL-232-AYUR',
      gmpCertified: true,
      variants: [
        { name: '100g Pack', sku: 'AY-TRIP-CHUR-100', mrp: 180, salePrice: 150, stock: 150, weight: 120 },
        { name: '250g Pack', sku: 'AY-TRIP-CHUR-250', mrp: 380, salePrice: 320, stock: 90, weight: 280 }
      ]
    },
    {
      name: 'Ashwagandha Vitality Tablets',
      slug: 'ashwagandha-vitality-tablets',
      shortDescription: 'Premium adaptogen tablets to relieve stress, anxiety, and fatigue.',
      longDescription: 'Crafted with premium extracts of Withania somnifera (Ashwagandha), these tablets act as a powerful rasayana to boost energy, lower cortisol levels, promote restful sleep, and enhance overall body strength.',
      benefitTags: ['Sexual Wellness', 'Immunity'],
      formulationSlug: 'tablet',
      conditionSlugs: ['sexual-wellness', 'immunity'],
      isClassical: false,
      composition: ['Ashwagandha Extract (Withania somnifera) - 500mg (standardized to 5% withanolides)'],
      indications: ['Stress', 'Chronic Fatigue', 'General Debility', 'Anxiety'],
      dosageInstructions: '1 tablet twice a day with warm milk or water, after meals.',
      routeOfAdministration: 'Oral',
      shelfLifeMonths: 36,
      mrp: 299,
      salePrice: 249,
      taxClass: 'GST_12',
      sku: 'AY-ASH-TAB-60',
      stockQuantity: 200,
      images: ['/uploads/ashwagandha_tab_1.jpg'],
      isBestSeller: true,
      isFeatured: true,
      manufacturerDetails: 'Ayurvade Wellness Labs, Dehradun',
      licenseNumber: 'DL-848-AYUR',
      gmpCertified: true,
      variants: [
        { name: '60 Tablets', sku: 'AY-ASH-TAB-60', mrp: 299, salePrice: 249, stock: 200, weight: 80 }
      ]
    },
    {
      name: 'Premium Kumkumadi Tailam',
      slug: 'premium-kumkumadi-tailam',
      shortDescription: 'Saffron skin-illuminating oil for age-defying radiance and spot reduction.',
      longDescription: 'Our Kumkumadi oil is an authentic formulation prepared from pure Kashmiri Saffron (Kumkuma) along with 25 other precious herbs. It improves skin complexion, texture, and reduces dark spots and fine lines under the eyes.',
      benefitTags: ['Hair & Skin'],
      formulationSlug: 'oil-tailam',
      conditionSlugs: ['hair-skin'],
      isClassical: true,
      classicalReferenceText: 'As per Ashtanga Hridaya',
      composition: ['Kesar (Saffron) - 1.2g', 'Lal Chandan (Pterocarpus santalinus) - 1.2g', 'Manjistha (Rubia cordifolia) - 1.2g', 'Goat Milk - Q.S.', 'Sesame Oil base - Q.S.'],
      indications: ['Dull skin', 'Hyperpigmentation', 'Acne Scars', 'Dark Circles'],
      dosageInstructions: 'Apply 3-5 drops on clean face and gently massage in upward circular strokes at night. Wash off next morning.',
      routeOfAdministration: 'External',
      shelfLifeMonths: 24,
      mrp: 999,
      salePrice: 799,
      taxClass: 'GST_18',
      sku: 'AY-KUM-OIL-15',
      stockQuantity: 80,
      images: ['/uploads/kumkumadi_oil_1.jpg', '/uploads/kumkumadi_oil_2.jpg'],
      isBestSeller: true,
      manufacturerDetails: 'Ayurvade Classical Pharmacy, Kerala',
      licenseNumber: 'DL-232-AYUR',
      gmpCertified: true,
      variants: [
        { name: '15ml Bottle', sku: 'AY-KUM-OIL-15', mrp: 999, salePrice: 799, stock: 80, weight: 50 },
        { name: '30ml Bottle', sku: 'AY-KUM-OIL-30', mrp: 1799, salePrice: 1499, stock: 40, weight: 80 }
      ]
    },
    {
      name: 'Organic Chyawanprash Lehyam',
      slug: 'organic-chyawanprash-lehyam',
      shortDescription: 'Classic immunity paste loaded with fresh Amla and 40+ forest herbs.',
      longDescription: 'Chyawanprash is a traditional Ayurvedic tonic to strengthen general health, enhance immunity, protect against coughs and colds, and build respiratory resilience. Prepared with fresh organic Amla (gooseberry) pulp and native wild herbs.',
      benefitTags: ['Immunity'],
      formulationSlug: 'lehyam',
      conditionSlugs: ['immunity'],
      isClassical: true,
      classicalReferenceText: 'As per Sharangadhara Samhita',
      composition: ['Fresh Amalaki Fruit Pulp - 40%', 'Dashmula Herbs - 15%', 'Ashtavarga Extracts - 5%', 'Raw Honey - 8%', 'Cow Ghee - 6%', 'Raw Sugar Cane base - Q.S.'],
      indications: ['Low Immunity', 'Chronic Fatigue', 'Cough & Cold', 'General Weakness'],
      dosageInstructions: 'Adults: 1 tablespoon (approx. 12g) twice daily. Children: 1/2 teaspoon. Best taken with warm milk or water.',
      routeOfAdministration: 'Oral',
      shelfLifeMonths: 36,
      mrp: 450,
      salePrice: 399,
      taxClass: 'GST_12',
      sku: 'AY-CHYW-LEH-500',
      stockQuantity: 120,
      images: ['/uploads/chyawanprash_1.jpg'],
      isNewLaunch: true,
      manufacturerDetails: 'Ayurvade Classical Pharmacy, Kerala',
      licenseNumber: 'DL-232-AYUR',
      gmpCertified: true,
      variants: [
        { name: '500g Jar', sku: 'AY-CHYW-LEH-500', mrp: 450, salePrice: 399, stock: 120, weight: 600 },
        { name: '1kg Jar', sku: 'AY-CHYW-LEH-1000', mrp: 850, salePrice: 749, stock: 70, weight: 1150 }
      ]
    },
    {
      name: 'Cold-Pressed Raw Amla Juice',
      slug: 'cold-pressed-raw-amla-juice',
      shortDescription: '100% natural, rich in Vitamin C, boosts skin, hair, and gut health.',
      longDescription: 'Made from fresh, wild-crafted gooseberries (Amalaki), cold-pressed directly to retain maximum active vitamin C, fibers, and antioxidants. Aids digestion, triggers detoxification, and stimulates collagen synthesis.',
      benefitTags: ['Immunity', 'Hair & Skin'],
      formulationSlug: 'juice',
      conditionSlugs: ['immunity', 'hair-skin'],
      isClassical: false,
      composition: ['Raw Amla Juice (Phyllanthus emblica) - 99.7%', 'Class II Preservatives (Sodium Benzoate) - 0.3%'],
      indications: ['Vitamin C Deficiency', 'Indigestion', 'Skin dullness', 'Hair thinning'],
      dosageInstructions: 'Dilute 30ml juice in 100ml warm water. Consume on an empty stomach in the morning.',
      routeOfAdministration: 'Oral',
      shelfLifeMonths: 18,
      mrp: 299,
      salePrice: 249,
      taxClass: 'GST_12',
      sku: 'AY-AMLA-JUI-1000',
      stockQuantity: 180,
      images: ['/uploads/amla_juice_1.jpg'],
      isBestSeller: true,
      manufacturerDetails: 'Ayurvade Wellness Labs, Dehradun',
      licenseNumber: 'DL-848-AYUR',
      gmpCertified: true,
      variants: [
        { name: '1L Bottle', sku: 'AY-AMLA-JUI-1000', mrp: 299, salePrice: 249, stock: 180, weight: 1100 }
      ]
    },
    {
      name: 'Liver Care Syrup (Liv-Defense)',
      slug: 'liver-care-syrup-liv-defense',
      shortDescription: 'Detoxifying syrup with Bhumyamalaki and Kalmegh for liver health.',
      longDescription: 'A herbal syrup engineered to cleanse liver enzymes, manage fatty liver changes, boost bile secretion, and resolve regular indigestion or loss of appetite. Features powerful bitter liver stimulants.',
      benefitTags: ['Liver Care'],
      formulationSlug: 'syrup',
      conditionSlugs: ['liver-care'],
      isClassical: false,
      composition: ['Bhumyamalaki (Phyllanthus niruri) - 400mg', 'Kalmegh (Andrographis paniculata) - 250mg', 'Katuki (Picrorhiza kurroa) - 150mg', 'Punarnava (Boerhavia diffusa) - 200mg'],
      indications: ['Fatty Liver', 'High Liver Enzymes', 'Anorexia', 'Alcohol Detoxification'],
      dosageInstructions: 'Take 10ml twice a day before meals, or as directed by a physician.',
      routeOfAdministration: 'Oral',
      shelfLifeMonths: 36,
      mrp: 220,
      salePrice: 189,
      taxClass: 'GST_12',
      sku: 'AY-LIV-SYR-200',
      stockQuantity: 220,
      images: ['/uploads/liv_syrup_1.jpg'],
      manufacturerDetails: 'Ayurvade Wellness Labs, Dehradun',
      licenseNumber: 'DL-848-AYUR',
      gmpCertified: true,
      variants: [
        { name: '200ml Bottle', sku: 'AY-LIV-SYR-200', mrp: 220, salePrice: 189, stock: 220, weight: 250 }
      ]
    },
    {
      name: 'Karela Jamun Sugar Regulator Juice',
      slug: 'karela-jamun-sugar-regulator-juice',
      shortDescription: 'Cold-pressed insulin helper juice for maintaining healthy blood glucose.',
      longDescription: 'Combines Bitter Gourd (Karela) and Black Plum (Jamun) seeds. Together, they stimulate insulin secretion, improve cellular sugar absorption, and aid metabolism. Highly recommended for pre-diabetic and diabetic routines.',
      benefitTags: ['Diabetes Care'],
      formulationSlug: 'juice',
      conditionSlugs: ['diabetes-care'],
      isClassical: false,
      composition: ['Raw Karela Juice - 60%', 'Raw Jamun Seed Extract - 39.7%', 'Preservatives - 0.3%'],
      indications: ['Hyperglycemia', 'Frequent Urination', 'Sugar Cravings'],
      dosageInstructions: 'Dilute 30ml in a glass of water. Take daily on an empty stomach.',
      routeOfAdministration: 'Oral',
      shelfLifeMonths: 18,
      mrp: 320,
      salePrice: 279,
      taxClass: 'GST_12',
      sku: 'AY-KAR-JUI-1000',
      stockQuantity: 140,
      images: ['/uploads/karela_jamun_juice.jpg'],
      manufacturerDetails: 'Ayurvade Wellness Labs, Dehradun',
      licenseNumber: 'DL-848-AYUR',
      gmpCertified: true,
      variants: [
        { name: '1L Bottle', sku: 'AY-KAR-JUI-1000', mrp: 320, salePrice: 279, stock: 140, weight: 1100 }
      ]
    },
    {
      name: 'Himalayan Shilajit Resins',
      slug: 'himalayan-shilajit-resins',
      shortDescription: '100% purified shilajit rich in fulvic acid for raw strength, power, and stamina.',
      longDescription: 'Authentic shilajit harvested from pristine Himalayan altitudes. Purified using traditional Shodhana methods, this sticky gold-tar resin contains >60% Fulvic Acid and trace minerals. Stimulates testosterone, enhances vitality, and speeds up muscle healing.',
      benefitTags: ['Sexual Wellness', 'Immunity'],
      formulationSlug: 'capsule', // we can use resin / capsule
      conditionSlugs: ['sexual-wellness', 'immunity'],
      isClassical: true,
      classicalReferenceText: 'As per Charaka Samhita',
      composition: ['Purified Shodhana Shilajit - 100%'],
      indications: ['Low Stamina', 'Male Infertility', 'Muscle Fatigue', 'Weak Bones'],
      dosageInstructions: 'Dissolve a pea-sized amount (250-500mg) in warm milk or green tea. Drink on an empty stomach in the morning.',
      routeOfAdministration: 'Oral',
      shelfLifeMonths: 36,
      mrp: 1250,
      salePrice: 999,
      taxClass: 'GST_18',
      sku: 'AY-SHIL-RES-20',
      stockQuantity: 100,
      images: ['/uploads/shilajit_resin_1.jpg'],
      isBestSeller: true,
      isFeatured: true,
      manufacturerDetails: 'Ayurvade Classical Pharmacy, Dehradun',
      licenseNumber: 'DL-848-AYUR',
      gmpCertified: true,
      variants: [
        { name: '20g Tar Jar', sku: 'AY-SHIL-RES-20', mrp: 1250, salePrice: 999, stock: 100, weight: 60 }
      ]
    },
    {
      name: 'Classical Dashmularishtam',
      slug: 'classical-dashmularishtam',
      shortDescription: 'Naturally fermented restorative tonic for women health and fatigue.',
      longDescription: 'Dashmularishtam is a classical naturally fermented liquid preparation made from ten potent roots (Dashmula) along with other recovery herbs. Widely used for physical weakness, fatigue, post-delivery recovery, and hormonal balance in women.',
      benefitTags: ['Immunity'],
      formulationSlug: 'arishtam-asava',
      conditionSlugs: ['immunity'],
      isClassical: true,
      classicalReferenceText: 'As per Sahasrayogam',
      composition: ['Bilva, Agnimantha, Shyonaka, Patala, Gambhari (10 roots) - 10%', 'Dhataki Flowers (natural fermenter) - 3%', 'Jaggery - Q.S.'],
      indications: ['Postpartum Weakness', 'General Debility', 'Muscle Spasms', 'Fatigue'],
      dosageInstructions: 'Mix 15-30ml with equal quantity of water. Take twice daily after meals.',
      routeOfAdministration: 'Oral',
      shelfLifeMonths: 60,
      mrp: 210,
      salePrice: 179,
      taxClass: 'GST_5',
      sku: 'AY-DASH-ARIS-450',
      stockQuantity: 90,
      images: ['/uploads/dashmularishtam.jpg'],
      manufacturerDetails: 'Ayurvade Classical Pharmacy, Kerala',
      licenseNumber: 'DL-232-AYUR',
      gmpCertified: true,
      variants: [
        { name: '450ml Bottle', sku: 'AY-DASH-ARIS-450', mrp: 210, salePrice: 179, stock: 90, weight: 520 }
      ]
    },
    {
      name: 'Orthocare Joint Relief Oil',
      slug: 'orthocare-joint-relief-oil',
      shortDescription: 'Penetrative herbal oil to soothe muscle stiffness and arthritis pain.',
      longDescription: 'A premium therapeutic massage oil prepared by cooking Mahanarayan Tailam and Dhanwantharam Tailam along with wintergreen oil. Relieves inflammatory joint pain, backaches, knee arthritis, and sports injuries.',
      benefitTags: ['Joint Care'],
      formulationSlug: 'oil-tailam',
      conditionSlugs: ['joint-care'],
      isClassical: false,
      composition: ['Mahanarayan Tailam - 30%', 'Dhanwantharam Tailam - 30%', 'Gandhapura Tailam (Wintergreen) - 15%', 'Pudina Phool - 5%'],
      indications: ['Rheumatoid Arthritis', 'Osteoarthritis', 'Backache', 'Neck pain', 'Stiffness'],
      dosageInstructions: 'Take 5-10ml oil and massage gently over the affected area for 10 minutes. Follow up with hot water fermentation if possible.',
      routeOfAdministration: 'External',
      shelfLifeMonths: 36,
      mrp: 350,
      salePrice: 299,
      taxClass: 'GST_18',
      sku: 'AY-ORTH-OIL-100',
      stockQuantity: 110,
      images: ['/uploads/ortho_oil.jpg'],
      isBestSeller: true,
      manufacturerDetails: 'Ayurvade Wellness Labs, Dehradun',
      licenseNumber: 'DL-848-AYUR',
      gmpCertified: true,
      variants: [
        { name: '100ml Bottle', sku: 'AY-ORTH-OIL-100', mrp: 350, salePrice: 299, stock: 110, weight: 120 }
      ]
    },
    // We will generate the remaining 30 items dynamically with a simple loop/list to hit exactly ~40 products.
  ];

  // Fill in to exactly 40 products
  const formulationSlugs = ['tablet', 'capsule', 'syrup', 'juice', 'oil-tailam', 'churna', 'kashayam', 'lehyam', 'bhasma', 'arishtam-asava', 'spray', 'powder-sachet', 'effervescent'];
  const conditionSlugs = ['weight-loss', 'liver-care', 'piles-relief', 'sexual-wellness', 'immunity', 'hair-skin', 'hangover-relief', 'diabetes-care', 'joint-care'];

  const extraProductNames = [
    { name: 'Garcinia Slim-Trim Capsules', c: 'weight-loss', f: 'capsule', desc: 'Accelerates fat burning and controls appetite.' },
    { name: 'Piles Care Instant Spray', c: 'piles-relief', f: 'spray', desc: 'Direct cooling spray for hemorrhoid swelling.' },
    { name: 'Morning After Hangover Sachet', c: 'hangover-relief', f: 'powder-sachet', desc: 'Detoxifies acetaldehyde and resets liver health.' },
    { name: 'Classical Maharasnadi Kashayam', c: 'joint-care', f: 'kashayam', desc: 'Herbal decoction for arthritic joints and nerve pain.' },
    { name: 'Panchakarma Bhringraj Oil', c: 'hair-skin', f: 'oil-tailam', desc: 'Traditional oil cooking to reduce dandruff & hair thinning.' },
    { name: 'Calcinated Swarna Bhasma', c: 'immunity', f: 'bhasma', desc: 'Incinerated nano-gold particles for absolute cell recovery.' },
    { name: 'Aloe Vera Wheatgrass Juice', c: 'immunity', f: 'juice', desc: 'Gut detoxifier juice loaded with enzymes.' },
    { name: 'Neem Blood Purifier Tablets', c: 'hair-skin', f: 'tablet', desc: 'Purifies skin breakouts, controls acne and blemishes.' },
    { name: 'Guduchi Satva Immunity Booster', c: 'immunity', f: 'churna', desc: 'Pure extract powder of Giloy (Tinospora cordifolia).' },
    { name: 'Triphala Effervescent Fizz Tabs', c: 'liver-care', f: 'effervescent', desc: 'Fizzy tablet digestion solution for daily bowel detox.' },
    { name: 'Shatavari Women Vitality Capsules', c: 'immunity', f: 'capsule', desc: 'Estrogen balancer and physical energy booster.' },
    { name: 'Brahmi Cognitive Syrup', c: 'immunity', f: 'syrup', desc: 'Improves concentration, memory retrieval and calms stress.' },
    { name: 'Yograj Guggulu Joint Tablets', c: 'joint-care', f: 'tablet', desc: 'Classical formula targeting vata in skeletal joints.' },
    { name: 'Mahamanjisthadi Skin Kashayam', c: 'hair-skin', f: 'kashayam', desc: 'Purifying blood decoction for eczema and dermatitis.' },
    { name: 'Gandharvahastadi Castor Oil', c: 'liver-care', f: 'oil-tailam', desc: 'Medicated laxative castor oil for bowel cleansing.' },
    { name: 'Classical Lohasavam Iron Tonic', c: 'immunity', f: 'arishtam-asava', desc: 'Fermented iron infusion to fight anemia and low hemoglobin.' },
    { name: 'Haridra Khanda Allergy Churna', c: 'hair-skin', f: 'churna', desc: 'Anti-histamine turmeric granules for hives and skin itch.' },
    { name: 'Aloe Vera Skin Hydrating Gel', c: 'hair-skin', f: 'spray', desc: 'Cooling skin topical moisture lock.' },
    { name: 'Acidity Relief Fizz Sachet', c: 'liver-care', f: 'powder-sachet', desc: 'Instant bubbling lemon drink for stomach fire relief.' },
    { name: 'Guggulu Max Pain Tablets', c: 'joint-care', f: 'tablet', desc: 'Fortified guggulu gum extracts for knee stiffness.' },
    { name: 'Classical Arjuna Heart Tablets', c: 'immunity', f: 'tablet', desc: 'Strengthens cardiac muscles and checks high blood pressure.' },
    { name: 'Sleep Tight Chamomile Valerian Capsules', c: 'immunity', f: 'capsule', desc: 'Non-habit forming botanical blend for deep delta sleep.' },
    { name: 'Cough Defense Tulsi Syrup', c: 'immunity', f: 'syrup', desc: 'Non-drowsy sore throat honey formula.' },
    { name: 'Slimming Green Tea Powder', c: 'weight-loss', f: 'churna', desc: 'Metabolic kickstarter herbal tea powder.' },
    { name: 'Liver Guard Detox Capsules', c: 'liver-care', f: 'capsule', desc: 'Milk thistle and Kutki daily shield.' },
    { name: 'Arishtam Kanakasava Bronchitis', c: 'immunity', f: 'arishtam-asava', desc: 'Classical formulation for asthma and chronic wheezing.' },
    { name: 'Bhasma Shankha Digestion Powder', c: 'liver-care', f: 'bhasma', desc: 'Calcinated conch shell neutralizer for extreme acid flux.' },
    { name: 'Classical Ksheerabala Neuromuscular Oil', c: 'joint-care', f: 'oil-tailam', desc: 'Cooked with cow milk for nerve pain and hemiplegia.' },
    { name: 'Piles Care Triphala Tablets', c: 'piles-relief', f: 'tablet', desc: 'Daily capsule ensuring soft motions and healing pile masses.' },
    { name: 'Giloy Ginger Detox Juice', c: 'immunity', f: 'juice', desc: 'Aromatic respiratory shield juice.' }
  ];

  let counter = 11;
  const productsToSeed = [...baseProducts];

  for (const extra of extraProductNames) {
    const isClassic = extra.name.toLowerCase().includes('classical');
    const sku = `AY-MOCK-PROD-${counter}`;
    const price = Math.floor(Math.random() * 500) + 150;
    const salePrice = Math.floor(price * 0.8);

    productsToSeed.push({
      name: extra.name,
      slug: extra.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      shortDescription: extra.desc,
      longDescription: `${extra.name} is a meticulously curated formulation. It contains high concentration extracts targeting specific lifestyle indicators. Produced in a WHO-GMP certified unit using traditional guidelines combined with modern safety analytics.`,
      benefitTags: [
        extra.c.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
        extra.f.charAt(0).toUpperCase() + extra.f.slice(1)
      ],
      formulationSlug: extra.f,
      conditionSlugs: [extra.c],
      isClassical: isClassic,
      classicalReferenceText: isClassic ? 'As per Bhaishajya Ratnavali' : null,
      composition: ['Active Herbal Extract - 80%', 'Excipients - Q.S.'],
      indications: ['General Wellness support', 'Targeted health parameter regulation'],
      dosageInstructions: '1-2 tablets/capsules daily or as recommended by the physician.',
      routeOfAdministration: 'Oral',
      shelfLifeMonths: 36,
      mrp: price,
      salePrice: salePrice,
      taxClass: 'GST_12',
      sku: sku,
      stockQuantity: Math.floor(Math.random() * 100) + 20,
      images: [`/uploads/mock_product_${counter}.jpg`],
      isBestSeller: Math.random() > 0.7,
      isNewLaunch: Math.random() > 0.7,
      manufacturerDetails: 'Ayurvade Health Care Units, Uttarakhand',
      licenseNumber: 'DL-552-AYUR',
      gmpCertified: true,
      variants: [
        { name: 'Standard Pack', sku: sku, mrp: price, salePrice: salePrice, stock: 50, weight: 100 }
      ]
    });
    counter++;
  }

  // Insert Products & Variants
  for (const item of productsToSeed) {
    const fCat = categories[item.formulationSlug];
    const cCats = item.conditionSlugs.map(slug => categories[slug]).filter(Boolean);

    const createdProduct = await prisma.product.create({
      data: {
        name: item.name,
        slug: item.slug,
        shortDescription: item.shortDescription,
        longDescription: item.longDescription,
        benefitTags: JSON.stringify(item.benefitTags),
        brand: item.brand,
        isClassical: item.isClassical,
        classicalReferenceText: item.classicalReferenceText,
        composition: JSON.stringify(item.composition),
        indications: JSON.stringify(item.indications),
        dosageInstructions: item.dosageInstructions,
        routeOfAdministration: item.routeOfAdministration,
        contraindicationsPrecautions: item.contraindicationsPrecautions,
        storageInstructions: item.storageInstructions,
        shelfLifeMonths: item.shelfLifeMonths,
        mrp: item.mrp,
        salePrice: item.salePrice,
        taxClass: item.taxClass,
        sku: item.sku,
        stockQuantity: item.stockQuantity,
        images: JSON.stringify(item.images),
        isBestSeller: item.isBestSeller,
        isNewLaunch: item.isNewLaunch,
        isFeatured: item.isFeatured || false,
        isActive: item.isActive || true,
        manufacturerDetails: item.manufacturerDetails,
        licenseNumber: item.licenseNumber,
        gmpCertified: item.gmpCertified,
        formulationCategoryId: fCat ? fCat.id : null,
        conditionCategories: {
          connect: cCats.map(c => ({ id: c.id }))
        }
      }
    });

    for (const v of item.variants) {
      await prisma.productVariant.create({
        data: {
          productId: createdProduct.id,
          variantName: v.name,
          sku: v.sku,
          mrp: v.mrp,
          salePrice: v.salePrice,
          stockQuantity: v.stock,
          weightGrams: v.weight,
        }
      });
    }
  }
  console.log('40 Products and variants seeded successfully!');

  // 7. Seed Combos
  const variant1 = await prisma.productVariant.findFirst({ where: { sku: 'AY-TRIP-CHUR-100' } });
  const variant2 = await prisma.productVariant.findFirst({ where: { sku: 'AY-ASH-TAB-60' } });
  const variant3 = await prisma.productVariant.findFirst({ where: { sku: 'AY-AMLA-JUI-1000' } });
  const variant4 = await prisma.productVariant.findFirst({ where: { sku: 'AY-LIV-SYR-200' } });

  const combosData = [
    {
      name: 'Daily Detox & Digest Combo',
      slug: 'daily-detox-digest-combo',
      description: 'Get clean guts and perfect digestion with Triphala Churna and Cold-Pressed Amla Juice.',
      images: JSON.stringify(['/uploads/combo_detox.jpg']),
      includedProducts: JSON.stringify([
        { variantId: variant1 ? variant1.id : 1, quantity: 1 },
        { variantId: variant3 ? variant3.id : 3, quantity: 1 }
      ]),
      comboMrp: 479,
      comboSalePrice: 349,
      savingsAmount: 130,
      benefitTags: JSON.stringify(['Immunity', 'Digestive Care']),
    },
    {
      name: 'Complete Stress Relief & Energy Shield',
      slug: 'complete-stress-relief-energy-shield',
      description: 'Fight fatigue and anxiety with Ashwagandha Vitality Tablets paired with Pure Himalayan Shilajit.',
      images: JSON.stringify(['/uploads/combo_vitality.jpg']),
      includedProducts: JSON.stringify([
        { variantId: variant2 ? variant2.id : 2, quantity: 1 },
        { variantId: 5, quantity: 1 } // Shilajit variant ID placeholder
      ]),
      comboMrp: 1549,
      comboSalePrice: 1099,
      savingsAmount: 450,
      benefitTags: JSON.stringify(['Stamina', 'Mind Balance']),
    },
    {
      name: 'Liver Health Revive Bundle',
      slug: 'liver-health-revive-bundle',
      description: 'Complete defensive shield for fatty liver enzymes and detoxifying decocations.',
      images: JSON.stringify(['/uploads/combo_liver.jpg']),
      includedProducts: JSON.stringify([
        { variantId: variant4 ? variant4.id : 4, quantity: 2 }
      ]),
      comboMrp: 440,
      comboSalePrice: 349,
      savingsAmount: 91,
      benefitTags: JSON.stringify(['Fatty Liver', 'Detox']),
    }
  ];

  for (const combo of combosData) {
    // If some variant targets were null in dummy environment, patch it
    const parsed = JSON.parse(combo.includedProducts);
    const resolvedProducts = [];
    for (const item of parsed) {
      if (item.variantId) {
        resolvedProducts.push(item);
      } else {
        const fallback = await prisma.productVariant.findFirst();
        resolvedProducts.push({ variantId: fallback.id, quantity: item.quantity });
      }
    }
    await prisma.combo.create({
      data: {
        ...combo,
        includedProducts: JSON.stringify(resolvedProducts)
      }
    });
  }
  console.log('Combos seeded.');

  // 8. Seed Blog Articles (8 articles)
  const blogsData = [
    {
      title: 'Demystifying the Three Doshas: Vata, Pitta, and Kapha',
      slug: 'demystifying-the-three-doshas',
      category: 'Ayurveda Core',
      authorDoctorId: doctors[0].id,
      coverImage: '/uploads/blog_doshas.jpg',
      richContent: '<h2>Introduction</h2><p>In Ayurvedic science, every individual is comprised of a unique combination of three vital force expressions, or Doshas: Vata (air/space), Pitta (fire/water), and Kapha (earth/water). Balanced doshas express perfect mental and physical stability, while an imbalance (Vakriti) triggers toxins and illnesses. Understanding your constitutional type allows you to eat, exercise, and take herbs specifically matched to your energy pattern.</p>',
      relatedProductIds: JSON.stringify([1]),
      metaTitle: 'Guide to Ayurvedic Doshas | Vata, Pitta, Kapha Balanced Routine',
      metaDescription: 'Learn about the three basic doshas of Ayurveda (Vata, Pitta, Kapha) and how to manage their balances through correct food and classic herbs.',
      isPublished: true,
      publishedAt: new Date(),
    },
    {
      title: 'Top 5 Ayurvedic Herbs for Daily Liver Detox',
      slug: 'top-5-herbs-for-liver-detox',
      category: 'Liver Health',
      authorDoctorId: doctors[1].id,
      coverImage: '/uploads/blog_liver.jpg',
      richContent: '<h2>The Gateway to Detox</h2><p>The liver (Yakrit) is the main site of metabolic operations and blood filtration. Toxins from modern processed foods, alcohol, and stress can load liver enzymes. Classic bitter herbs like Kalmegh, Bhumyamalaki, and Katuki act as protective shields. They stimulate bile flow, regenerate hepatic cells, and clear toxic congestion safely.</p>',
      relatedProductIds: JSON.stringify([6]),
      metaTitle: '5 Natural Herbs to Cleanse and Detoxify Your Liver',
      metaDescription: 'Discover the top five medicinal plants used in classical Ayurveda to clear fatty liver deposits and lower liver enzymes naturally.',
      isPublished: true,
      publishedAt: new Date(),
    },
    {
      title: 'Ashwagandha: The Ultimate Modern Adaptogen',
      slug: 'ashwagandha-ultimate-modern-adaptogen',
      category: 'Stress & Mental Wellness',
      authorDoctorId: doctors[2].id,
      coverImage: '/uploads/blog_ashwa.jpg',
      richContent: '<h2>Why Ashwagandha is Essential Today</h2><p>Our lifestyles are more stressed than ever. Cortisol, the stress hormone, stays active, triggering sleep issues, high blood pressure, and weight gain. Ashwagandha (Withania somnifera) is classified as a Rasayana that brings down anxiety, balances brain functions, and boosts physical strength without raising nervous stress.</p>',
      relatedProductIds: JSON.stringify([2]),
      metaTitle: 'Ashwagandha Benefits for Cortisol Control and Sleep Recovery',
      metaDescription: 'Detailed review of clinical research on Ashwagandha extract. Learn how it lowers anxiety and aids muscle recovery.',
      isPublished: true,
      publishedAt: new Date(),
    },
    {
      title: 'How to Manage Joint Stiffness During Winter',
      slug: 'manage-joint-stiffness-during-winter',
      category: 'Joint Care',
      authorDoctorId: doctors[0].id,
      coverImage: '/uploads/blog_joint.jpg',
      richContent: '<p>Winter cold increases Vata dosha, causing dry joints, pain, and cracking knees. Massage the joints daily with cooked Mahanarayan Oil or Dhanwantharam Oil to keep synovial fluids active and lubricated. Avoid cold, dry meals; prefer hot vegetable soups seasoned with ginger and cumin.</p>',
      relatedProductIds: JSON.stringify([10]),
      isPublished: true,
      publishedAt: new Date(),
    },
    {
      title: 'The Truth About Natural Piles Management',
      slug: 'the-truth-about-natural-piles-management',
      category: 'Digestive Health',
      authorDoctorId: doctors[1].id,
      coverImage: '/uploads/blog_piles.jpg',
      richContent: '<p>Piles (Arsha) are primarily triggered by chronic digestive fire depletion (Mandagni) and constipation. Regular colon cleansing using Triphala powder and using direct cooling sprays locally can reduce swelling and bleeding fast. Hydration is the single most important rule.</p>',
      relatedProductIds: JSON.stringify([1, 12]),
      isPublished: true,
      publishedAt: new Date(),
    },
    {
      title: 'Saffron and Kumkumadi: Secrets of Ancient Ayurvedic Skincare',
      slug: 'saffron-kumkumadi-secrets-of-skincare',
      category: 'Skin & Beauty',
      authorDoctorId: doctors[0].id,
      coverImage: '/uploads/blog_skin.jpg',
      richContent: '<p>Kashmiri saffron is celebrated for bringing deep skin luster. When cooked with goat milk, vetiver, and red sandalwood (forming Kumkumadi Tailam), it acts as an absolute cellular night repair oil, fading hyperpigmentation and boosting overall brightness.</p>',
      relatedProductIds: JSON.stringify([3]),
      isPublished: true,
      publishedAt: new Date(),
    },
    {
      title: 'Amla: The King of Vitamin C and Anti-Aging',
      slug: 'amla-king-of-vitamin-c',
      category: 'Superfoods',
      authorDoctorId: doctors[2].id,
      coverImage: '/uploads/blog_amla.jpg',
      richContent: '<p>Amla (Amalaki) is one of the richest organic vitamin C sources available. It handles oxidative free-radicals, keeps hair follicles strong, helps digestion, and acts as a powerful cell rejuvenation tonic. Drink 30ml diluted in water every morning.</p>',
      relatedProductIds: JSON.stringify([5]),
      isPublished: true,
      publishedAt: new Date(),
    },
    {
      title: 'Managing Blood Sugar Levels with Ayurveda',
      slug: 'managing-blood-sugar-with-ayurveda',
      category: 'Metabolic Wellness',
      authorDoctorId: doctors[2].id,
      coverImage: '/uploads/blog_diabetes.jpg',
      richContent: '<p>Ayurvedic scriptures describe pre-diabetes as Prameha. It is heavily connected to heavy, sweet meals and inactive habits. Herbs like Karela (Bitter gourd), Jamun seeds, and Vijaysar wood contain phytochemicals that mimic insulin and control HbA1c curves naturally.</p>',
      relatedProductIds: JSON.stringify([7]),
      isPublished: true,
      publishedAt: new Date(),
    }
  ];

  for (const blog of blogsData) {
    await prisma.blog.create({ data: blog });
  }
  console.log('Blogs seeded.');

  // 9. Seed Promotions (Coupons & Banners)
  await prisma.promotion.createMany({
    data: [
      {
        name: 'Welcome Percentage Discount',
        type: 'PERCENTAGE',
        code: 'WELCOME15',
        discountValue: 15.0,
        minCartValue: 500,
        maxDiscount: 200,
        isActive: true,
        displayLocation: 'STRIP',
      },
      {
        name: 'Monsoon Flat Discount',
        type: 'FLAT',
        code: 'RAIN100',
        discountValue: 100.0,
        minCartValue: 1200,
        isActive: true,
        displayLocation: 'POPUP',
      },
      {
        name: 'Free Amla Juice Promotion',
        type: 'FREE_GIFT',
        code: 'FREEAMLA',
        discountValue: 0.0,
        minCartValue: 2000,
        freeProductVariantId: variant3 ? variant3.id : 5,
        freeProductQty: 1,
        isActive: true,
        displayLocation: 'HERO',
      }
    ]
  });
  console.log('Promotions and coupons seeded.');

  // 10. Seed Branches (Clinical centers)
  const branchesData = [
    {
      name: 'Ayurvade Kottakkal Branch',
      address: '12, Mahatma Gandhi Road, Near Central Library',
      city: 'Bangalore',
      contact: '+918022445566',
      mapLink: 'https://maps.google.com/?q=Bangalore',
      services: JSON.stringify(['Panchakarma Treatment', 'Doctor Consultation', 'Classical Medicine Pharmacy']),
      isActive: true,
    },
    {
      name: 'Ayurvade Kovalam Wellness Centre',
      address: 'Beach Road, Opposite Kovalam Beach Resort',
      city: 'Trivandrum',
      contact: '+914712488990',
      mapLink: 'https://maps.google.com/?q=Trivandrum',
      services: JSON.stringify(['Stress Management Retreat', 'Abhyanga Massage Therapy', 'Physician Advice']),
      isActive: true,
    }
  ];

  for (const branch of branchesData) {
    await prisma.branch.create({ data: branch });
  }
  console.log('Branches seeded.');

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
