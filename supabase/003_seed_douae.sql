-- ============================================================================
-- DOUAE DIGITAL TWIN — Authentic Seed Migration (Douae Rahmani CV)
-- Strictly faithful to Douae Rahmani's verified academic & internship record.
-- ============================================================================

insert into public.profiles (
  slug, full_name, role_fr, role_en, tagline_fr, tagline_en,
  summary_fr, summary_en, availability_fr, availability_en,
  availability_short_fr, availability_short_en, school_fr, school_en,
  location_fr, location_en, email, linkedin_url, github_url, status
) values (
  'douae-rahmani',
  'Douae Rahmani',
  'Élève-ingénieure en Génie Financier — Option Actuariat & Finance',
  'Financial Engineering Student — Actuarial Science & Finance Track',
  'Je mesure le risque pour éclairer la décision.',
  'Measuring risk to inform strategic decisions.',
  'Élève-ingénieure en 5e année de Génie Financier, option Actuariat et Finance, à l''EMSI Tanger. Formée aux mathématiques actuarielles, à l''assurance vie et non-vie, à la gestion des risques et à l''analyse financière, je transforme les données en modèles rigoureux et en recommandations opérationnelles.',
  '5th-year Financial Engineering student (Actuarial Science & Finance track) at EMSI Tangier. Trained in actuarial mathematics, life and non-life insurance, risk management, and financial analysis, I turn financial data into rigorous models and actionable recommendations.',
  'Stage PFE de 4 mois · Disponible dès le 1er février 2027',
  '4-Month Final-Year Internship (PFE) · Available from Feb 1, 2027',
  'PFE 4 mois · 1er fév. 2027',
  'PFE 4 mos · Feb 1, 2027',
  'EMSI Tanger — 5e année Génie Financier (2022–2027)',
  'EMSI Tangier — 5th-Year Financial Engineering (2022–2027)',
  'Tanger, Maroc · Mobilité Maroc & International',
  'Tangier, Morocco · Mobile across Morocco & Abroad',
  'rahmanidouae2005@gmail.com',
  'https://www.linkedin.com/in/douae-rahmani-706a262aa/',
  'https://github.com/rahmanidouae2005-source',
  'published'
) on conflict (slug) do nothing;

insert into public.site_settings (id, default_lang, show_virtual_office, show_game, contact_enabled)
values ('global', 'fr', true, true, true)
on conflict (id) do nothing;

insert into public.certifications (id, title_fr, title_en, issuer, platform, year, domains, summary_fr, summary_en, status, display_order) values
('cert-ibm', 'Python for Data Science, AI & Development', 'Python for Data Science, AI & Development', 'IBM', 'Coursera', 2025, array['data-analytics','finance-quantitative'], 'Programmation Python appliquée à la manipulation de données (Pandas, NumPy) et au développement analytique.', 'Python programming applied to data manipulation (Pandas, NumPy) and analytical development.', 'published', 1),
('cert-uiuc', 'Corporate Finance II: Financing Investments and Managing Risk', 'Corporate Finance II: Financing Investments and Managing Risk', 'University of Illinois Urbana-Champaign', 'Coursera', 2025, array['ingenierie-financiere','finance-entreprise','actuariat-risques'], 'Financement des investissements, structure du capital, coût du capital et gestion des risques financiers.', 'Investment financing, capital structure, cost of capital, and financial risk management.', 'published', 2),
('cert-educba', 'Complete Insurance Operations & Risk Management', 'Complete Insurance Operations & Risk Management', 'EDUCBA', 'Coursera', 2025, array['actuariat-risques'], 'Opérations d''assurance, cycle de souscription, gestion des sinistres et pilotage des risques assurantiels.', 'Insurance operations, underwriting lifecycle, claims management, and insurance risk steering.', 'published', 3),
('cert-uva', 'Foundations of Business Strategy', 'Foundations of Business Strategy', 'University of Virginia', 'Coursera', 2025, array['finance-entreprise'], 'Analyse stratégique, positionnement concurrentiel et création de valeur durable.', 'Strategic analysis, competitive positioning, and sustainable value creation.', 'published', 4),
('cert-ofppt', 'Accueil professionnel, Interculturalité et Leadership citoyen', 'Professional Hospitality, Interculturality & Civic Leadership', 'OFPPT', 'Formation qualifiante', 2025, array['controle-interne'], 'Communication professionnelle, coordination interculturelle et leadership sur le terrain.', 'Professional communication, cross-cultural coordination, and on-site leadership.', 'published', 5)
on conflict (id) do nothing;

insert into public.education (id, period_fr, period_en, year, title_fr, title_en, institution_fr, institution_en, location_fr, location_en, description_fr, description_en, highlight, status, display_order) values
('edu-emsi', '2022 – 2027 (En cours)', '2022 – 2027 (Ongoing)', 2027, 'Diplôme d''Ingénieur en Génie Financier — Option Actuariat & Finance', 'Financial Engineering Degree — Actuarial Science & Finance Track', 'EMSI Tanger (École Marocaine des Sciences de l''Ingénieur)', 'EMSI Tangier (Moroccan School of Engineering Sciences)', 'Tanger, Maroc', 'Tangier, Morocco', 'Mathématiques actuarielles, assurance vie et non-vie, gestion des risques, finance quantitative, ingénierie financière, contrôle interne et data analytics.', 'Actuarial mathematics, life and non-life insurance, risk management, quantitative finance, financial engineering, internal control, and data analytics.', true, 'published', 1),
('edu-bac', '2021 – 2022', '2021 – 2022', 2022, 'Baccalauréat Sciences Physiques — Option Français', 'High School Diploma in Physical Sciences — French Track', 'Lycée (Tanger)', 'High School (Tangier)', 'Tanger, Maroc', 'Tangier, Morocco', 'Formation scientifique rigoureuse orientée mathématiques, physique et méthodologie analytique.', 'Rigorous scientific training focused on mathematics, physics, and analytical methodology.', false, 'published', 2)
on conflict (id) do nothing;

insert into public.achievements (id, category, title_fr, title_en, organization_fr, organization_en, date_label, year, summary_fr, summary_en, highlight, status, display_order) values
('ach-fma-2026', 'distinction', '3e place — Olympiades Forum Assur''Carrière 2026', '3rd Place — Forum Assur''Carrière 2026 Olympiads', 'Fédération Marocaine de l''Assurance (FMA)', 'Moroccan Insurance Federation (FMA)', 'Novembre 2026', 2026, 'Distinction obtenue lors des Olympiades du Forum Assur''Carrière à Casablanca, récompensant l''analyse actuarielle et assurantielle.', '3rd place distinction at the Forum Assur''Carrière Olympiads in Casablanca, recognizing actuarial and insurance analysis.', true, 'published', 1),
('ach-medays-2026', 'engagement', 'Participation — 18e édition du Forum International MEDays', 'Participation — 18th MEDays International Forum', 'Institut Amadeus', 'Amadeus Institute', 'Novembre 2026', 2026, 'Participation au Forum International MEDays à Tanger (25–28 novembre 2026), échanges sur les enjeux géoéconomiques et financiers.', 'Participated in the 18th MEDays International Forum in Tangier (Nov 25–28, 2026), covering geoeconomic and financial topics.', false, 'published', 2)
on conflict (id) do nothing;

insert into public.game_missions (id, order_index, title_fr, title_en, summary_fr, summary_en, status) values
('mission-1', 1, 'Mission 1 — The Financial Analyst', 'Mission 1 — The Financial Analyst', 'Explorer le bureau, collecter 3 pièces financières et identifier le goulot de trésorerie.', 'Explore the office, collect 3 financial records, and identify the liquidity bottleneck.', 'published'),
('mission-2', 2, 'Mission 2 — The Risk Investigator', 'Mission 2 — The Risk Investigator', 'Comparer deux pièces justificatives, isoler une anomalie et verrouiller le contrôle interne.', 'Compare two conflicting records, isolate an anomaly, and lock the internal control safeguard.', 'published'),
('mission-3', 3, 'Mission 3 — The Data Scientist', 'Mission 3 — The Data Scientist', 'Assembler le pipeline analytique (Collecte → Nettoyage → Modélisation → Validation) pour débloquer la visualisation.', 'Connect the analytical pipeline (Collect → Clean → Model → Validate) to unlock the interactive visualization.', 'published'),
('mission-4', 4, 'Mission 4 — The Strategic Decision', 'Mission 4 — The Strategic Decision', 'Mobiliser les indices collectés en salle de réunion pour bâtir une stratégie face à un aléa de marché.', 'Combine collected evidence in the boardroom to build a balanced strategy under a market shock.', 'published'),
('mission-5', 5, 'Mission 5 — Beyond the Desk', 'Mission 5 — Beyond the Desk', 'Débloquer l''archive exécutive reliée en direct aux projets réels de Douae Rahmani.', 'Unlock the executive archive linked live to Douae Rahmani''s real portfolio projects.', 'published')
on conflict (id) do nothing;

-- After creating your admin user in Supabase Auth Dashboard, link their UUID here:
-- insert into public.admin_users (user_id, email, role)
-- values ('YOUR-AUTH-USER-UUID', 'rahmanidouae2005@gmail.com', 'owner');
