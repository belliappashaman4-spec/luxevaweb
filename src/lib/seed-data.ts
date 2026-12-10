import type {
  BlogPost,
  ProjectItem,
  SeoPage,
  ServiceItem,
  SiteContentBundle,
  SiteSettings,
} from "./types";

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: "default",
  brand_name: "LuxevaCare",
  tagline: "Spaces That Speak. Living That Inspires.",
  logo_url: "/images/luxevacare-logo.png",
  favicon_url: "/images/luxevacare-logo.png",
  phone: "+91 89015 83221",
  email: "luxevacareinteriors@gmail.com",
  whatsapp_number: "918901583221",
  address: "2, Thirupalya Main Rd, Neotown, Hebbagodi, Bengaluru, Karnataka 560100",
  city: "Bengaluru",
  state: "Karnataka",
  postal_code: "560100",
  country: "India",
  google_maps_embed_url:
    "https://www.google.com/maps?q=2+Thirupalya+Main+Rd+Neotown+Hebbagodi+Bengaluru+Karnataka+560100&output=embed",
  google_maps_link:
    "https://maps.google.com/?q=2+Thirupalya+Main+Rd+Neotown+Hebbagodi+Bengaluru+Karnataka+560100",
  instagram_url: "https://instagram.com/luxevacare",
  facebook_url: "https://facebook.com/luxevacare",
  linkedin_url: "https://linkedin.com/company/luxevacare",
  pinterest_url: "",
  ga_measurement_id: "",
  gsc_verification: "",
  updated_at: new Date().toISOString(),
};

export const DEFAULT_SITE_CONTENT: SiteContentBundle = {
  homepage_hero: {
    eyebrow: "Architectural Interiors & Turnkey Execution — Bengaluru & Delhi NCR",
    headline: "Spaces That Speak. Living That Inspires.",
    subheading:
      "Thoughtfully designed interiors. Exceptional craftsmanship. Spaces created around the way you live.",
    primaryCtaLabel: "Explore Projects",
    primaryCtaHref: "/projects",
    secondaryCtaLabel: "Enquire Now",
    secondaryCtaHref: "/contact",
    heroImage: "/images/portfolio/dining/Dining_01.jpg",
    heroImageAlt:
      "Architectural dining salon with sculptural black dining table, stone-clad floating staircase, slatted timber screen, and open kitchen by LuxevaCare",
  },
  homepage_intro: {
    eyebrow: "The Studio",
    headline: "Architecture from the inside out, shaped by light, material honesty, and human rhythm.",
    paragraphs: [
      "LuxevaCare is a Bengaluru-based interior architecture and execution practice dedicated to calm, enduring residential and commercial spaces. We approach every commission as an architectural composition rather than surface decoration.",
      "From spatial planning and custom fluted wood joinery to veined marble curation and turnkey site supervision, our multidisciplinary team brings clarity, discipline, and tactile warmth to every square foot.",
    ],
    featuredImage: "/images/portfolio/details/Interior_Details_01.jpg",
    featuredImageAlt:
      "Architectural detail of fluted wood, veined marble, and brushed brass with concealed warm lighting",
    caption: "Atelier Craft Study — Fluted timber, veined marble, and brushed brass precision.",
  },
  homepage_philosophy: {
    eyebrow: "Design Philosophy",
    headline: "Restraint is where true luxury begins.",
    intro:
      "We favor materials that age with dignity—veined Italian marble, fluted walnut and oak millwork, smoked glass, and brushed brass—paired with architectural proportion and quiet precision.",
    image: "/images/portfolio/details/Interior_Details_02.jpg",
    imageAlt:
      "Architectural junction uniting vertical fluted walnut, brushed brass trim, and honed veined marble",
    pillars: [
      {
        number: "01",
        title: "Spatial Clarity",
        description:
          "Before selecting a single finish, we resolve circulation, sightlines, daylight orientation, and acoustic calm.",
      },
      {
        number: "02",
        title: "Material Honesty",
        description:
          "Authentic stone, solid veneers, breathable mineral finishes, and custom brasswork chosen for longevity and touch.",
      },
      {
        number: "03",
        title: "Integrated Execution",
        description:
          "Design intent is protected through detailed shop drawings, millwork engineering, and rigorous on-site supervision.",
      },
    ],
  },
  homepage_why_choose: {
    eyebrow: "Why LuxevaCare",
    headline: "Single-point accountability from architectural concept to final styling.",
    items: [
      {
        title: "Bespoke Architectural Perspective",
        description:
          "Every residence and workspace is conceived individually around your routines, light exposure, and architectural envelope—never adapted from catalog templates.",
      },
      {
        title: "Precision Joinery & Engineering",
        description:
          "Detailed technical drawings, concealed lighting channels, and factory-calibrated carpentry ensure millimetre-level joinery alignment.",
      },
      {
        title: "Transparent Specification & Milestones",
        description:
          "Dedicated client portal visibility covering material approvals, milestone schedules, design presentations, and site progress updates.",
      },
      {
        title: "Dedicated Site Execution",
        description:
          "Our execution specialists coordinate civil work, MEP, custom furniture, and finishing trades under one disciplined workflow.",
      },
    ],
  },
  homepage_process: {
    eyebrow: "Our Process",
    headline: "A measured, five-stage path from brief to handover.",
    steps: [
      {
        step: "01",
        title: "Discovery & Spatial Audit",
        durationNote: "Stage I",
        description:
          "We study your lifestyle or workplace needs, measure the site envelope, evaluate daylight, and align on project scope and priorities.",
      },
      {
        step: "02",
        title: "Architectural Concept & Zoning",
        durationNote: "Stage II",
        description:
          "Comprehensive spatial layouts, visual direction boards, and 3D architectural studies that establish proportion, flow, and mood.",
      },
      {
        step: "03",
        title: "Materiality & Technical Detailing",
        durationNote: "Stage III",
        description:
          "Curated physical material samples—stone, timber, brass, glass, and textiles—followed by construction-grade working drawings.",
      },
      {
        step: "04",
        title: "Craftsmanship & Site Execution",
        durationNote: "Stage IV",
        description:
          "Coordinated civil execution, custom modular fabrication, millwork installation, and quality checkpoints tracked in your client portal.",
      },
      {
        step: "05",
        title: "Styling & Handover",
        durationNote: "Stage V",
        description:
          "Final lighting calibration, custom furniture placement, soft furnishings, thorough snag inspection, and handover documentation.",
      },
    ],
  },
  homepage_stats: {
    note: "Development placeholder metrics — replace with verified company figures in Admin → Website Content before launch.",
    items: [
      {
        value: 10,
        suffix: "",
        label: "Core Interior Disciplines",
        note: "End-to-end residential & commercial capabilities",
      },
      {
        value: 5,
        suffix: "",
        label: "Structured Delivery Stages",
        note: "From discovery through final styling",
      },
      {
        value: 100,
        suffix: "%",
        label: "Bespoke Specification",
        note: "Tailored material & lighting schedules",
      },
      {
        value: 1,
        suffix: "",
        label: "Dedicated Client Portal",
        note: "Live approvals, milestones & documentation",
      },
    ],
  },
  homepage_cta: {
    eyebrow: "Private Consultation",
    headline: "Begin a conversation about your space.",
    description:
      "Whether planning a complete residence in Bengaluru, a bespoke modular kitchen, or a refined executive studio, we welcome the opportunity to understand your vision.",
    buttonLabel: "Schedule a Consultation",
    buttonHref: "/contact",
  },
  about_content: {
    eyebrow: "About LuxevaCare",
    headline: "Crafting serene, architectural interiors anchored in craftsmanship.",
    lead: "LuxevaCare brings together interior architecture, bespoke millwork, and turnkey project execution for discerning residential and commercial clients across Bengaluru.",
    storyParagraphs: [
      "Founded with a commitment to quiet precision, LuxevaCare bridges the gap that often separates conceptual design from on-site build quality. We believe extraordinary interiors emerge when architectural rigor and tactile warmth coexist effortlessly.",
      "Every project begins with listening—understanding how natural light enters a room at dawn, how families gather around a kitchen island, or how an executive workspace supports deep focus. Our designs resist fleeting trends in favor of calm proportions, authentic materials, and thoughtful detailing.",
    ],
    missionTitle: "Our Mission",
    missionBody:
      "To design and execute deeply personal, architecturally coherent interiors where every material junction, lighting contour, and functional detail elevates everyday living.",
    visionTitle: "Our Vision",
    visionBody:
      "To set a benchmark in Bengaluru for transparent, design-led interior execution—uniting studio-level artistry with reliable engineering and client clarity.",
    approachTitle: "Our Design Approach",
    approachSteps: [
      {
        title: "Context Before Ornament",
        detail: "We study architectural structure, orientation, ventilation, and acoustic needs prior to aesthetic styling.",
      },
      {
        title: "Tactile Material Curation",
        detail: "Natural stones, timber veneers, fluted glass, and custom brass hardware are reviewed together under actual site light.",
      },
      {
        title: "Detail-Led Execution",
        detail: "Every shadow gap, concealed hinge, stone mitre, and cove profile is documented before execution begins.",
      },
    ],
    craftsmanshipTitle: "Craftsmanship & Quality Discipline",
    craftsmanshipBody:
      "True luxury reveals itself in what happens at close range: the weight of a brushed brass inlay, the flush alignment of fluted timber shutters, and the smooth continuity of book-matched marble. We work with specialized artisans, calibrated modular workshops, and multi-stage site inspections to protect every detail.",
    studioImage: "/images/portfolio/apartments/Apartments_03.jpg",
    studioImageAlt: "LuxevaCare complete contemporary residence architectural view",
  },
  testimonials: {
    note: "Placeholder entries for layout verification — replace with verified client testimonials via Admin → Website Content before publishing publicly.",
    items: [
      {
        id: "t-1",
        quote:
          "[Verified Client Testimonial Placeholder] Add an authenticated quote from a completed LuxevaCare residential client through the Admin Content Manager.",
        author: "Verified Client Name (Placeholder)",
        location: "Indiranagar, Bengaluru",
        projectType: "Complete Home Interiors",
        isPlaceholder: true,
      },
      {
        id: "t-2",
        quote:
          "[Verified Client Testimonial Placeholder] Add an authenticated review highlighting LuxevaCare's modular kitchen craftsmanship and site coordination.",
        author: "Verified Client Name (Placeholder)",
        location: "Whitefield, Bengaluru",
        projectType: "Modular Kitchen & Dining",
        isPlaceholder: true,
      },
      {
        id: "t-3",
        quote:
          "[Verified Client Testimonial Placeholder] Add an authenticated commercial workspace client endorsement via the Admin Portal.",
        author: "Verified Client Name (Placeholder)",
        location: "Koramangala, Bengaluru",
        projectType: "Executive Office Interiors",
        isPlaceholder: true,
      },
    ],
  },
  team_members: {
    note: "Studio leadership & execution specialists.",
    items: [
      {
        id: "tm-1",
        name: "Anuj Yadav",
        role: "Founder & Chief Operating Officer (COO)",
        bio: "With over 8 years of experience in the interior design industry, Anuj Yadav leads business operations, project execution, and client relationships at Luxeva Care—ensuring every project reflects quality, innovation, and precision.",
        image: "/images/leadership/anuj-yadav-hd.jpg",
        isPlaceholder: false,
      },
      {
        id: "tm-2",
        name: "Head of Execution & Joinery",
        role: "Technical Detailing & Site Delivery",
        bio: "Oversees construction drawings, custom millwork engineering, vendor coordination, and multi-stage quality audits across Bengaluru residences.",
        image: "/images/portfolio/details/Interior_Details_02.jpg",
        isPlaceholder: false,
      },
      {
        id: "tm-3",
        name: "Senior Material & Styling Lead",
        role: "FF&E Curation & Bespoke Furniture",
        bio: "Directs stone curation, bespoke furniture specification, architectural textiles, and final white-glove handover styling.",
        image: "/images/portfolio/details/Interior_Details_03.jpg",
        isPlaceholder: false,
      },
    ],
  },
  navigation: {
    items: [
      { label: "Projects", href: "/projects" },
      { label: "Services", href: "/services" },
      { label: "Estimator", href: "/cost-calculator" },
      { label: "Founder", href: "/founder" },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  footer: {
    statement:
      "LuxevaCare is an interior design and turnkey execution studio serving Bengaluru and Delhi NCR—crafting serene residences, bespoke kitchens, smart automated homes, and refined commercial environments.",
    copyright: "LuxevaCare. All rights reserved.",
    studioHours: "Monday – Saturday, 10:00 AM – 7:00 PM (Experience Centre Open)",
    serviceAreas: "Bengaluru (Hebbagodi, Electronic City, Indiranagar, Koramangala, Whitefield, HSR Layout) & Delhi NCR (South Delhi, Gurugram, Noida, Greater Noida)",
  },
};

const nowIso = new Date().toISOString();

export const DEFAULT_SERVICES: Omit<ServiceItem, "id">[] = [
  {
    slug: "residential-interior-design",
    name: "Residential Interior Design",
    short_title: "Residential Interiors",
    category: "Residential",
    tagline: "Calm, cohesive residences shaped around how you live.",
    summary:
      "Comprehensive interior architecture for villas, penthouses, and apartments in Bengaluru—balancing spatial flow, natural light, and timeless materiality.",
    description:
      "Our residential interior design service encompasses holistic spatial planning, custom millwork architecture, lighting design, surface curation, and turnkey execution. Every room is composed as part of a unified architectural narrative rather than disconnected decorative gestures.",
    deliverables: [
      "Architectural space planning & furniture layouts",
      "Photorealistic 3D visual studies & material palettes",
      "Electrical, HVAC, plumbing & false ceiling working drawings",
      "Custom joinery, marble, and architectural lighting specifications",
      "Coordinated site execution & final handover styling",
    ],
    process_notes: "Tailored to new handovers, independent villas, and luxury apartments across Bengaluru.",
    hero_image: "/images/portfolio/apartments/Apartments_01.jpg",
    gallery_images: [
      "/images/portfolio/apartments/Apartments_01.jpg",
      "/images/portfolio/apartments/Apartments_02.jpg",
      "/images/portfolio/living-rooms/Living_Rooms_01.jpg",
    ],
    is_available: true,
    is_featured: true,
    sort_order: 1,
    seo_title: "Residential Interior Design in Bangalore | LuxevaCare",
    seo_description:
      "Bespoke residential interior design in Bangalore by LuxevaCare. Architectural planning, natural marble & wood, and turnkey execution for modern luxury homes.",
    canonical_url: "https://luxevacare.com/services/residential-interior-design",
    og_image: "/images/portfolio/apartments/Apartments_01.jpg",
    image_alt: "Luxury residential interior design in Bangalore with warm cove lighting and tailored lounge",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "living-room-interiors",
    name: "Living Room Interiors",
    short_title: "Living Rooms",
    category: "Residential",
    tagline: "Architectural gathering spaces defined by warmth and proportion.",
    summary:
      "Refined living and formal lounge interiors integrating backlit niches, custom fluted joinery, layered architectural lighting, and marble focal accents.",
    description:
      "The living room establishes the emotional tone of a home. We choreograph seating proportions, acoustic wall treatments, bespoke consoles, sheer daylight filtration, and concealed cove illumination so the room transitions gracefully from quiet mornings to evening hosting.",
    deliverables: [
      "Seating & circulation layout optimization",
      "Custom fluted timber or backlit marble feature wall architecture",
      "Layered ambient, task, and accent lighting plan",
      "Bespoke media consoles, shelving & soft furnishing curation",
    ],
    process_notes: "Available as part of a full-home commission or focused living & dining upgrade.",
    hero_image: "/images/portfolio/living-rooms/Living_Rooms_01.jpg",
    gallery_images: [
      "/images/portfolio/living-rooms/Living_Rooms_01.jpg",
      "/images/portfolio/living-rooms/Living_Rooms_02.jpg",
      "/images/portfolio/living-rooms/Living_Rooms_04.jpg",
    ],
    is_available: true,
    is_featured: true,
    sort_order: 2,
    seo_title: "Luxury Living Room Interior Design Bangalore | LuxevaCare",
    seo_description:
      "Architectural living room interior design in Bangalore. Custom millwork, natural marble surfaces, layered lighting, and bespoke seating by LuxevaCare.",
    canonical_url: "https://luxevacare.com/services/living-room-interiors",
    og_image: "/images/portfolio/living-rooms/Living_Rooms_01.jpg",
    image_alt: "Luxury living room with backlit wood niches, brass chandelier, and neutral lounge",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "bedroom-interiors",
    name: "Bedroom Interiors",
    short_title: "Bedroom Suites",
    category: "Residential",
    tagline: "Restorative private sanctuaries tuned for calm and comfort.",
    summary:
      "Serene master suites and guest bedrooms crafted with fluted walnut walls, backlit stone accents, upholstered headboards, and warm dimmable lighting.",
    description:
      "We design bedrooms as quiet retreats free from visual clutter. Thoughtful headboard architecture, seamless wardrobe integration, sheer drapery, and warm low-glare lighting create restorative environments built for deep rest.",
    deliverables: [
      "Master & guest suite spatial zoning",
      "Custom bed frames, upholstered or fluted walnut headboards",
      "Integrated bedside pendant lighting & concealed electrical details",
      "Drapery, acoustic rugs, and natural palette specification",
    ],
    process_notes: "Designed to pair seamlessly with adjacent dressing galleries and ensuite bathrooms.",
    hero_image: "/images/portfolio/bedrooms/Bedrooms_01.jpg",
    gallery_images: [
      "/images/portfolio/bedrooms/Bedrooms_01.jpg",
      "/images/portfolio/bedrooms/Bedrooms_05.jpg",
      "/images/portfolio/bedrooms/Bedrooms_02.jpg",
    ],
    is_available: true,
    is_featured: true,
    sort_order: 3,
    seo_title: "Bedroom Interior Designers in Bangalore | LuxevaCare",
    seo_description:
      "Serene luxury bedroom interior design in Bangalore. Fluted walnut walls, marble headboards, warm lighting, and tailored storage by LuxevaCare.",
    canonical_url: "https://luxevacare.com/services/bedroom-interiors",
    og_image: "/images/portfolio/bedrooms/Bedrooms_01.jpg",
    image_alt: "Luxury master bedroom suite with fluted walnut paneling and warm ambient lighting",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "modular-kitchen-design",
    name: "Modular Kitchen Design",
    short_title: "Modular Kitchens",
    category: "Residential",
    tagline: "Architectural precision engineered for daily culinary rhythm.",
    summary:
      "Custom-engineered modular kitchens in Bengaluru combining warm walnut & taupe cabinetry, waterfall marble islands, and recessed architectural task lighting.",
    description:
      "A great kitchen unites ergonomic discipline with architectural beauty. We plan work triangles, wet and dry zones, concealed pantry systems, built-in appliance towers, and European hardware so your kitchen performs effortlessly for years.",
    deliverables: [
      "Ergonomic workflow & built-in appliance tower planning",
      "Precision factory-finished cabinetry & hardware engineering",
      "Book-matched marble, quartzite, or stone waterfall island detailing",
      "Under-cabinet linear lighting & utility zone coordination",
    ],
    process_notes: "Built to accommodate Indian cooking workflows alongside modern European minimalism.",
    hero_image: "/images/portfolio/kitchens/Kitchens_01.jpg",
    gallery_images: [
      "/images/portfolio/kitchens/Kitchens_01.jpg",
      "/images/portfolio/kitchens/Kitchens_02.jpg",
      "/images/portfolio/kitchens/Kitchens_03.jpg",
    ],
    is_available: true,
    is_featured: true,
    sort_order: 4,
    seo_title: "Modular Kitchen Designers in Bangalore | LuxevaCare",
    seo_description:
      "Architectural modular kitchen design in Bangalore by LuxevaCare. Precision walnut cabinetry, monolithic marble islands, and ergonomic layouts.",
    canonical_url: "https://luxevacare.com/services/modular-kitchen-design",
    og_image: "/images/portfolio/kitchens/Kitchens_01.jpg",
    image_alt: "Luxury modular kitchen with walnut cabinetry, marble waterfall island, and brass pendants",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "wardrobe-design",
    name: "Wardrobe Design",
    short_title: "Wardrobes & Dressing",
    category: "Residential",
    tagline: "Tailored dressing galleries and seamless architectural storage.",
    summary:
      "Custom walk-in closets, tinted glass wardrobes, and floor-to-ceiling built-in storage organized around your exact garments and accessories.",
    description:
      "We treat storage as integrated architecture. From bronze-tinted glass shutters with warm sensor-driven vertical LEDs to tailored accessory drawers and upholstered center ottomans, every wardrobe is calibrated to your daily ritual.",
    deliverables: [
      "Personalized internal compartmentalization drawings",
      "Walk-in dressing ottoman, island & vanity integration",
      "Tinted glass, walnut veneer, and matte lacquer shutter systems",
      "Soft-close architectural hardware & integrated 2700K lighting",
    ],
    process_notes: "Custom-built to ceiling heights with precision metal framing.",
    hero_image: "/images/portfolio/wardrobes/Wardrobes_01.jpg",
    gallery_images: [
      "/images/portfolio/wardrobes/Wardrobes_01.jpg",
      "/images/portfolio/wardrobes/Wardrobes_02.jpg",
      "/images/portfolio/wardrobes/Wardrobes_03.jpg",
    ],
    is_available: true,
    is_featured: true,
    sort_order: 5,
    seo_title: "Custom Wardrobe & Walk-in Closet Design Bangalore | LuxevaCare",
    seo_description:
      "Bespoke walk-in wardrobe and tinted glass closet design in Bangalore crafted with warm LED joinery by LuxevaCare.",
    canonical_url: "https://luxevacare.com/services/wardrobe-design",
    og_image: "/images/portfolio/wardrobes/Wardrobes_01.jpg",
    image_alt: "Luxury walk-in wardrobe with smoked glass doors, warm LED shelves, and center ottoman",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "complete-home-interiors",
    name: "Complete Home Interiors",
    short_title: "Complete Home",
    category: "Residential",
    tagline: "End-to-end turnkey home interiors under one studio roof.",
    summary:
      "Full-home interior design and turnkey execution in Bengaluru—covering living, dining, bedrooms, modular kitchen, wardrobes, bathrooms, lighting, and styling.",
    description:
      "Our Complete Home Interiors program delivers total architectural continuity across your entire residence. With a single studio leading concept design, working drawings, civil modifications, modular manufacturing, bespoke furniture, and styling, you experience calm coordination from bare shell to move-in ready.",
    deliverables: [
      "Complete architectural & interior design package",
      "Modular kitchen, wardrobes, spa bath vanities & bespoke carpentry",
      "False ceiling, electrical, lighting & marble surface finishing",
      "Dedicated project coordination & live Client Portal tracking",
      "Final soft furnishings, artwork placement & handover audit",
    ],
    process_notes: "Ideal for 3BHK, 4BHK, duplex apartments, and independent villas across Bengaluru.",
    hero_image: "/images/portfolio/apartments/Apartments_02.jpg",
    gallery_images: [
      "/images/portfolio/apartments/Apartments_01.jpg",
      "/images/portfolio/apartments/Apartments_02.jpg",
      "/images/portfolio/apartments/Apartments_03.jpg",
    ],
    is_available: true,
    is_featured: true,
    sort_order: 6,
    seo_title: "Complete Home Interiors in Bangalore | Turnkey Luxury Design | LuxevaCare",
    seo_description:
      "End-to-end complete home interiors in Bangalore by LuxevaCare. Turnkey residential design, modular kitchens, wardrobes, and architectural execution.",
    canonical_url: "https://luxevacare.com/services/complete-home-interiors",
    og_image: "/images/portfolio/apartments/Apartments_02.jpg",
    image_alt: "Complete luxury home interior design in Bangalore by LuxevaCare",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "commercial-interiors",
    name: "Commercial Interiors",
    short_title: "Commercial Spaces",
    category: "Commercial",
    tagline: "Spatial brand experiences built with poise and durability.",
    summary:
      "Design and execution for boutique showrooms, private clinics, hospitality lounges, and client-facing commercial environments in Bengaluru.",
    description:
      "Commercial environments communicate brand authority the moment a visitor steps inside. We craft high-durability, architecturally memorable commercial interiors that guide visitor flow, enhance acoustics, and reflect your brand stature.",
    deliverables: [
      "Brand-aligned spatial strategy & customer journey layout",
      "High-traffic natural stone & timber surface specifications",
      "Custom reception counters, display joinery & lighting design",
      "MEP coordination & schedule-disciplined commercial execution",
    ],
    process_notes: "Structured for retail boutiques, private practices, studios, and hospitality venues.",
    hero_image: "/images/portfolio/dining/Dining_01.jpg",
    gallery_images: [
      "/images/portfolio/dining/Dining_01.jpg",
      "/images/portfolio/details/Interior_Details_01.jpg",
    ],
    is_available: true,
    is_featured: false,
    sort_order: 7,
    seo_title: "Commercial Interior Designers in Bangalore | LuxevaCare",
    seo_description:
      "Architectural commercial interior design in Bangalore. Boutique retail, hospitality, and studio environments crafted by LuxevaCare.",
    canonical_url: "https://luxevacare.com/services/commercial-interiors",
    og_image: "/images/portfolio/dining/Dining_01.jpg",
    image_alt: "Luxury hospitality and commercial interior featuring marble, brass, and custom lighting",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "office-interiors",
    name: "Office Interiors",
    short_title: "Office Interiors",
    category: "Commercial",
    tagline: "Quietly refined executive offices and collaborative studios.",
    summary:
      "Thoughtful workplace architecture for founder suites, architectural studios, family offices, and modern teams in Bengaluru.",
    description:
      "Today's finest workspaces balance acoustic calm with refined materiality. We design boardrooms, executive cabins, collaborative lounges, and ergonomic workstations that feel grounded, inspiring, and impeccably organized.",
    deliverables: [
      "Workplace zoning, acoustic planning & ergonomic layout",
      "Executive cabins, boardrooms & concealed AV integration",
      "Custom timber acoustic paneling & architectural lighting",
      "Turnkey fit-out execution & commissioning",
    ],
    process_notes: "Focused on boutique offices, executive suites, and design-forward workplaces.",
    hero_image: "/images/project-office.jpg",
    gallery_images: [
      "/images/project-office.jpg",
      "/images/portfolio/details/Interior_Details_02.jpg",
    ],
    is_available: true,
    is_featured: false,
    sort_order: 8,
    seo_title: "Office Interior Designers in Bangalore | Executive Workspaces | LuxevaCare",
    seo_description:
      "Luxury office interior designers in Bangalore. Acoustic walnut paneling, executive suites, and refined workplace architecture by LuxevaCare.",
    canonical_url: "https://luxevacare.com/services/office-interiors",
    og_image: "/images/project-office.jpg",
    image_alt: "Luxury executive office interior design in Bangalore with natural wood and architectural lighting",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "interior-renovation",
    name: "Interior Renovation",
    short_title: "Interior Renovation",
    category: "Residential",
    tagline: "Reimagining existing structures with contemporary clarity.",
    summary:
      "Architectural remodeling and interior transformation for established Bengaluru homes—upgrading spatial flow, finishes, lighting, kitchens, and spa bathrooms.",
    description:
      "Renovating an existing residence demands careful structural sensitivity alongside creative vision. We assess civil constraints, modernize electrical and plumbing cores, open dark layouts to natural light, and introduce cohesive marble and timber finishes.",
    deliverables: [
      "On-site structural & services feasibility assessment",
      "Demolition, civil reconfiguration & waterproofing supervision",
      "Modern marble flooring, kitchen, wardrobe & bathroom upgrades",
      "Complete before-and-after architectural transformation",
    ],
    process_notes: "Managed with clean site discipline and clear phase-wise milestones.",
    hero_image: "/images/portfolio/bathrooms/Bathrooms_01.jpg",
    gallery_images: [
      "/images/portfolio/bathrooms/Bathrooms_01.jpg",
      "/images/portfolio/living-rooms/Living_Rooms_03.jpg",
      "/images/renovation-before.jpg",
    ],
    is_available: true,
    is_featured: false,
    sort_order: 9,
    seo_title: "Home Interior Renovation in Bangalore | LuxevaCare",
    seo_description:
      "Architectural home interior renovation and remodeling in Bangalore. Transform dated apartments and villas into calm luxury spaces with LuxevaCare.",
    canonical_url: "https://luxevacare.com/services/interior-renovation",
    og_image: "/images/portfolio/bathrooms/Bathrooms_01.jpg",
    image_alt: "Luxury renovated marble spa bathroom with backlit vanity and frameless glass shower",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "custom-furniture-and-styling",
    name: "Custom Furniture and Styling",
    short_title: "Custom Furniture",
    category: "Bespoke",
    tagline: "Sculptural bespoke pieces and curated finishing touches.",
    summary:
      "Made-to-measure solid wood joinery, veined marble dining and center tables, custom upholstery, and editorial interior styling tailored to your room's exact scale.",
    description:
      "Off-the-shelf furniture rarely honors the exact proportions of an architectural room. We design custom marble dining tables, tailored linen sofas, fluted wall panels, brass lighting accents, and layered textile schemes.",
    deliverables: [
      "Bespoke furniture design drawings & ergonomic prototyping",
      "Solid timber, natural marble & brushed brass fabrication",
      "Custom upholstery in Belgian linen, bouclé, and fine leathers",
      "Drapery, hand-knotted rugs, ceramics & art curation",
    ],
    process_notes: "Commissioned independently for styled spaces or integrated into turnkey projects.",
    hero_image: "/images/portfolio/details/Interior_Details_01.jpg",
    gallery_images: [
      "/images/portfolio/details/Interior_Details_01.jpg",
      "/images/portfolio/details/Interior_Details_02.jpg",
      "/images/portfolio/details/Interior_Details_03.jpg",
    ],
    is_available: true,
    is_featured: false,
    sort_order: 10,
    seo_title: "Custom Furniture & Interior Styling Bangalore | LuxevaCare",
    seo_description:
      "Bespoke architectural furniture, marble tables, fluted joinery, and luxury interior styling in Bangalore crafted by LuxevaCare.",
    canonical_url: "https://luxevacare.com/services/custom-furniture-and-styling",
    og_image: "/images/portfolio/details/Interior_Details_01.jpg",
    image_alt: "Custom fluted timber, veined marble, and brushed brass architectural detailing",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "home-automation",
    name: "Smart Home Automation",
    short_title: "Home Automation",
    category: "Bespoke",
    tagline: "Effortless lighting scenes, motorized drapery, climate & security control.",
    summary:
      "Seamless smart home automation across Bengaluru and Delhi NCR—integrating architectural dimming, motorized curtains, smart locks, HVAC climate scenes, and voice/app control. Enquire now for custom quotation.",
    description:
      "Modern luxury living pairs quiet architectural craft with invisible intelligence. Our home automation specialists design wired and wireless smart ecosystems tailored to your electrical layout—letting you shift from morning daylight to evening entertaining with a single touch or voice command.",
    deliverables: [
      "Architectural dimming & custom mood lighting scene programming",
      "Motorized sheer & blackout curtain tracks integrated into ceiling pelmets",
      "Smart digital door locks, video door phones & security sensors",
      "AC/HVAC climate automation & unified mobile app + voice integration",
    ],
    process_notes: "Available across Bengaluru & Delhi NCR — enquire now for custom site quotation.",
    hero_image: "/images/projects/indiranagar-living/05-staircase-dining-salon.jpg",
    gallery_images: [
      "/images/projects/indiranagar-living/05-staircase-dining-salon.jpg",
      "/images/projects/indiranagar-living/01-grand-lounge-perspective.jpg",
      "/images/projects/koramangala-kitchen/01-open-kitchen-perspective.jpg",
    ],
    is_available: true,
    is_featured: true,
    sort_order: 11,
    seo_title: "Smart Home Automation in Bengaluru & Delhi NCR | LuxevaCare",
    seo_description:
      "Custom smart home automation in Bengaluru & Delhi NCR—architectural lighting scenes, motorized drapery, security, and climate control. Enquire now for quotation.",
    canonical_url: "https://luxevacare.com/services/home-automation",
    og_image: "/images/projects/indiranagar-living/05-staircase-dining-salon.jpg",
    image_alt: "Smart home architectural LED lighting and automated living space by LuxevaCare",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
];

export const DEFAULT_PROJECTS: Omit<ProjectItem, "id">[] = [
  {
    slug: "courtyard-residence-indiranagar",
    title: "Indiranagar Luxury Living Residences",
    subtitle: "Arched Fluted-Glass Partitions, Coffered Ceilings & Illuminated Duplex Living",
    category: "Residential",
    project_type: "Living & Dining Interiors",
    location: "Indiranagar, Bengaluru",
    area_sqft: "3,400 sq. ft.",
    year: "2026",
    summary:
      "Expansive contemporary duplex living and dining lounges defined by a sculpted hexagonal coffered ceiling, bespoke sage-grey channel-tufted sectional with gold trim, arched oak & backlit fluted-glass partition, and an illuminated black-granite staircase.",
    description:
      "Crafted for gracious contemporary living in Indiranagar, this completed residence flows effortlessly from a formal drawing room into an open dining hall. A custom arched oak and backlit fluted-glass screen softly divides the spaces without breaking sightlines across polished Italian beige marble floors. Grooved champagne wall paneling with amber-bronze niches, a bespoke sage-grey sectional accented in brushed gold, and an illuminated black-granite glass-railed staircase anchor the home in luminous architectural detail.",
    design_concept:
      "Fluid living-to-dining sightlines anchored by arched oak & backlit fluted-glass joinery, hexagonal coffered ceilings, and crisp linear LED staircase illumination.",
    materials_finishes: [
      "Arched Warm Oak & Backlit Fluted-Glass Partition Joinery",
      "Polished Italian Beige Marble Flooring & Sculpted Lacquer Center Table",
      "Grooved Champagne Wall Paneling with Backlit Amber-Bronze Niches",
      "Sage-Grey Channel-Tufted Sectional & Ivory Tufted Dining Ensemble with Brushed Gold Trim",
      "Black-Granite & Glass-Railed Staircase with Integrated Linear LED Inlays",
      "Sculpted Hexagonal Coffered & Multi-Tiered Recessed Cove Ceilings",
    ],
    cover_image: "/images/projects/indiranagar-living/01-grand-lounge-perspective.jpg",
    cover_image_alt:
      "Grand formal living lounge in Indiranagar residence featuring sage-grey channel-tufted sectional, grooved champagne paneling, backlit bronze niches, and arched oak fluted-glass partition",
    gallery_images: [
      {
        url: "/images/projects/indiranagar-living/01-grand-lounge-perspective.jpg",
        alt: "Grand formal living lounge in Indiranagar residence featuring sage-grey channel-tufted sectional sofa, grooved champagne wall paneling, backlit bronze niches, and arched oak fluted-glass partition",
        caption:
          "Formal Living Lounge — Continuous sage-grey channel-tufted sectional with brushed gold trim, grooved champagne feature wall, and arched oak & fluted-glass portal opening to the dining hall.",
      },
      {
        url: "/images/projects/indiranagar-living/02-arched-fluted-partition.jpg",
        alt: "Arched warm oak and backlit fluted-glass partition divider with vintage double-sided brass station clock framing the drawing room",
        caption:
          "Arched Oak & Fluted-Glass Divider — Custom backlit timber-and-ribbed-glass screen accented with a double-sided brass station clock and sculptural warm wall sconce.",
      },
      {
        url: "/images/projects/indiranagar-living/03-living-sightline-arch.jpg",
        alt: "Axial living-to-dining sightline across polished Italian marble flooring, sculptural white coffee table, and textured bronze-brown TV wall through the arched portal",
        caption:
          "Living-to-Dining Sightline — Polished Italian beige marble flooring linking the textured TV media wall and lounge seating through the arched portal to the open dining salon.",
      },
      {
        url: "/images/projects/indiranagar-living/04-sectional-drawing-room.jpg",
        alt: "Bespoke sage-grey L-shaped channel-tufted sectional with brushed gold base trim beneath a sculpted hexagonal coffered ceiling and backlit amber-bronze display niches",
        caption:
          "Drawing Room & Sculpted Ceiling — Hexagonal coffered ceiling, tailored Roman blinds, and backlit amber-bronze wall niches framing the bespoke L-shaped sectional.",
      },
      {
        url: "/images/projects/indiranagar-living/05-staircase-dining-salon.jpg",
        alt: "Open duplex dining salon anchored by a black-granite glass-railed staircase with glowing white LED step profiles and multi-tiered cove ceiling",
        caption:
          "Illuminated Staircase & Dining Hall — Black-granite floating staircase with glass balustrade, crisp linear LED step lighting, and a multi-tiered cove ceiling.",
      },
      {
        url: "/images/projects/indiranagar-living/06-tufted-dining-elevation.jpg",
        alt: "Formal six-seater ivory tufted velvet dining ensemble beneath a sculpted palm-blade chandelier fan, flanked by vertical staircase LED inlays and a round-mirror wash vanity",
        caption:
          "Formal Dining & Vanity Alcove — Six-seater ivory tufted dining set with brass-capped legs, framed by vertical LED architectural wall strips and a recessed wash-vanity niche.",
      },
    ],
    before_image: "",
    after_image: "",
    is_featured: true,
    status: "published",
    sort_order: 1,
    seo_title: "Indiranagar Luxury Living Residences | LuxevaCare Portfolio",
    seo_description:
      "Explore LuxevaCare's completed luxury living and dining residence in Indiranagar, Bengaluru featuring arched fluted-glass partitions, coffered ceilings, Italian marble, and an illuminated staircase.",
    canonical_url: "https://luxevacare.com/projects/courtyard-residence-indiranagar",
    og_image: "/images/projects/indiranagar-living/01-grand-lounge-perspective.jpg",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "monolith-kitchen-koramangala",
    title: "Koramangala Architectural Modular Kitchens",
    subtitle: "Fluted Slate-Grey Peninsula, Suspended Timber Gantry & Handleless Joinery",
    category: "Residential",
    project_type: "Modular Kitchen Design",
    location: "Koramangala, Bengaluru",
    area_sqft: "620 sq. ft.",
    year: "2026",
    summary:
      "Open-plan contemporary modular kitchen anchored by a vertically fluted slate-grey breakfast peninsula, suspended matte-black and teak lighting gantry, handleless Gola-profile cabinetry, and a slim open display partition flowing into the dining salon.",
    description:
      "Designed for modern Indian culinary living and effortless open entertaining in Koramangala, this modular kitchen pairs precision handleless slate-grey cabinetry with crisp white quartz countertops and warm architectural illumination. A vertically fluted breakfast peninsula beneath a suspended black-steel and teak planter gantry creates an inviting social anchor, while an illuminated open timber-and-steel shelving divider seamlessly links the kitchen to an eight-seater marble dining room.",
    design_concept:
      "Handleless dual-tier slate-grey cabinetry, vertically fluted peninsula millwork, and warm 3000K linear LED reveals transitioning effortlessly into open dining.",
    materials_finishes: [
      "Matte & Gloss Slate-Grey Handleless Gola-Profile Modular Cabinetry",
      "Vertically Fluted Charcoal Peninsula Cladding with Crisp White Quartz Worktops",
      "Suspended Matte-Black Steel & Natural Teak Overhead Planter & Task-Light Gantry",
      "Floor-to-Ceiling Open Steel & Walnut Architectural Display Partition",
      "Smoked-Glass Black-Framed Showcase Cabinet with Backlit Warm Timber Niche",
      "Seamless Cream-White Quartz Backsplash with Dual-Tier Linear LED Strip Illumination",
    ],
    cover_image: "/images/projects/koramangala-kitchen/01-open-kitchen-perspective.jpg",
    cover_image_alt:
      "Open-plan Koramangala architectural modular kitchen featuring fluted slate-grey peninsula, suspended black steel and teak overhead shelf with trailing greenery, and handleless backlit grey cabinetry",
    gallery_images: [
      {
        url: "/images/projects/koramangala-kitchen/01-open-kitchen-perspective.jpg",
        alt: "Open-plan Koramangala architectural modular kitchen featuring fluted slate-grey peninsula, suspended black steel and teak overhead shelf with trailing greenery, and handleless backlit grey cabinetry",
        caption:
          "Open Kitchen Overview — Vertically fluted slate-grey peninsula, suspended black-steel and teak planter gantry, and dual-tier backlit cabinetry framed by an open display divider.",
      },
      {
        url: "/images/projects/koramangala-kitchen/02-fluted-peninsula-tower.jpg",
        alt: "Fluted charcoal breakfast peninsula beside full-height matte slate-grey appliance and pantry tower with slim black steel and walnut open shelving partition",
        caption:
          "Peninsula & Tall Pantry Tower — Fluted breakfast counter paired with a floor-to-ceiling matte slate-grey appliance tower, built-in oven, and illuminated steel-and-walnut open shelving.",
      },
      {
        url: "/images/projects/koramangala-kitchen/03-kitchen-dining-sightline.jpg",
        alt: "Open sightline from the slate-grey kitchen peninsula past the illuminated display divider toward an eight-seater white marble dining table beneath a cascading crystal chandelier",
        caption:
          "Kitchen-to-Dining Sightline — Seamless transition past the quartz peninsula and suspended timber gantry into the formal dining salon with sculpted wood chairs and a cascading crystal chandelier.",
      },
      {
        url: "/images/projects/koramangala-kitchen/04-peninsula-gantry-elevation.jpg",
        alt: "Direct elevation of the fluted breakfast peninsula styled with brass barware under the illuminated teak-and-steel overhead gantry looking toward the main cooking wall",
        caption:
          "Breakfast Bar & Overhead Gantry — Crisp white quartz entertaining counter beneath warm recessed LED gantry illumination, aligned symmetrically with the rear culinary wall.",
      },
      {
        url: "/images/projects/koramangala-kitchen/05-gola-hob-elevation.jpg",
        alt: "Symmetrical cooking wall elevation showing handleless black Gola-profile slate-grey drawers, four-burner black glass hob, concealed sleek black chimney hood, and dual-level warm LED strips",
        caption:
          "Culinary Hob Elevation — Handleless black Gola-profile base drawers, four-burner built-in hob, sleek concealed black hood, and continuous linear LED reveals along the loft and backsplash.",
      },
      {
        url: "/images/projects/koramangala-kitchen/06-wet-zone-glass-niche.jpg",
        alt: "Corner wet-zone prep counter with undermount stainless-steel sink, seamless cream-white backsplash, black-framed smoked glass display cabinet, and warm backlit walnut accent niche",
        caption:
          "Prep Counter & Smoked-Glass Niche — Undermount stainless sink and seamless cream-white backsplash accented by a black-framed glass cabinet above an illuminated warm walnut niche.",
      },
    ],
    before_image: "",
    after_image: "",
    is_featured: true,
    status: "published",
    sort_order: 2,
    seo_title: "Koramangala Architectural Modular Kitchens | LuxevaCare Portfolio",
    seo_description:
      "Explore LuxevaCare's completed architectural modular kitchen in Koramangala, Bengaluru featuring a fluted slate-grey peninsula, suspended teak gantry, Gola-profile joinery, and open dining sightlines.",
    canonical_url: "https://luxevacare.com/projects/monolith-kitchen-koramangala",
    og_image: "/images/projects/koramangala-kitchen/01-open-kitchen-perspective.jpg",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "sanctuary-suite-whitefield",
    title: "Whitefield Master Bedroom Sanctuaries",
    subtitle: "Carved Teak Arches, Botanical Mural, Cane Spindle Bed & Herringbone Parquet",
    category: "Residential",
    project_type: "Bedroom Interiors",
    location: "Whitefield, Bengaluru",
    area_sqft: "780 sq. ft.",
    year: "2026",
    summary:
      "A tranquil tropical-heritage master suite uniting a custom carved dark-timber slatted arch over a sepia botanical mural, woven cane four-poster spindle bed, arched plaster TV wall paneling, and warm herringbone oak parquet flooring.",
    description:
      "Conceived as a timeless retreat in Whitefield, this master bedroom balances classical Indian-colonial craftsmanship with serene contemporary restraint. A sculpted dark-walnut slatted arch frames a hand-toned sepia palm mural behind a solid teak and woven-cane spindle bed, flanked by turned bedside chests and fluted celadon lamps. Across the herringbone parquet floor, arched timber-and-plaster wall moldings and a bobbin-legged walnut console anchor the media elevation in warm afternoon light.",
    design_concept:
      "Heritage Indian teak-and-cane joinery paired with sepia tropical wall art, arched plaster moldings, and sunlit herringbone wood flooring.",
    materials_finishes: [
      "Custom Carved Dark-Walnut Slatted Canopy Arch & Arched Wall Moldings",
      "Hand-Toned Sepia Tropical Botanical Mural Wallpaper",
      "Solid Teak & Woven Rattan-Cane Four-Poster Spindle Bed with Turned Nightstands",
      "Warm Natural Oak Herringbone Parquet Flooring & Vintage Patterned Rug",
      "Bobbin-Turned Three-Drawer Walnut Media Console & Beaded Wood Floor Lamp",
      "Fluted Celadon Ceramic Bedside Lamps, Pleated Linen Shades & Stepped Ceiling Cornice",
    ],
    cover_image: "/images/projects/whitefield-master/01-colonial-headboard-suite.jpg",
    cover_image_alt:
      "Whitefield master bedroom suite with carved dark-timber slatted arch framing a sepia tropical botanical mural, woven cane and teak spindle bed, celadon bedside lamps, and herringbone wood flooring",
    gallery_images: [
      {
        url: "/images/projects/whitefield-master/01-colonial-headboard-suite.jpg",
        alt: "Symmetrical front elevation of the master bedroom featuring a woven rattan-cane four-poster spindle bed, carved dark-wood slatted arch, sepia palm mural, and herringbone parquet floor",
        caption:
          "Master Bed Sanctuary — Carved dark-timber slatted canopy arch framing a sepia botanical mural behind the teak-and-cane spindle bed, paired with fluted celadon bedside lamps.",
      },
      {
        url: "/images/projects/whitefield-master/02-botanical-spindle-bed.jpg",
        alt: "Three-quarter view of the carved teak and cane spindle bed dressed in terracotta, ivory, and block-printed textiles beside a walnut nightstand and blue-and-white porcelain planter",
        caption:
          "Handcrafted Timber & Textiles — Solid teak turned posts, woven cane headboard panels, layered terracotta-and-ivory linens, and a block-printed throw anchored on herringbone oak flooring.",
      },
      {
        url: "/images/projects/whitefield-master/03-arched-media-wall-angle.jpg",
        alt: "Angled suite view highlighting the arched dark-walnut slatted wall framing recessed cream plaster panels, beaded wood floor lamp, vintage rug, and turned-leg walnut TV console",
        caption:
          "Arched Timber & Plaster Elevation — Sculpted dark-wood wall arches over recessed plaster moldings, a beaded timber floor lamp, and warm sunlight sweeping across the herringbone parquet.",
      },
      {
        url: "/images/projects/whitefield-master/04-symmetrical-tv-elevation.jpg",
        alt: "Direct axial perspective from the foot of the bed toward the symmetrically framed wall-mounted TV and three-drawer walnut console on bobbin-turned legs beneath a stepped ceiling cornice",
        caption:
          "Axial Media Wall & Walnut Console — Symmetrical arched molding bay housing the recessed display and a bespoke three-drawer walnut console on bobbin-turned legs.",
      },
    ],
    before_image: "",
    after_image: "",
    is_featured: true,
    status: "published",
    sort_order: 3,
    seo_title: "Whitefield Master Bedroom Sanctuaries | LuxevaCare Portfolio",
    seo_description:
      "Explore LuxevaCare's tropical-heritage master bedroom in Whitefield, Bengaluru featuring carved teak arches, a sepia botanical mural, woven cane spindle bed, and herringbone parquet flooring.",
    canonical_url: "https://luxevacare.com/projects/sanctuary-suite-whitefield",
    og_image: "/images/projects/whitefield-master/01-colonial-headboard-suite.jpg",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "atelier-executive-suite-lavelle-road",
    title: "The Atelier Executive Office",
    subtitle: "Commercial Workplace & Executive Studio Architecture",
    category: "Commercial",
    project_type: "Office Interiors",
    location: "Central Bengaluru",
    area_sqft: "2,800 sq. ft.",
    year: "2026",
    summary:
      "A refined executive studio anchored by solid timber conference furniture, full-height glazing overlooking greenery, and raw architectural poise.",
    description:
      "Departing from sterile corporate offices, The Atelier Executive Office embraces architectural authenticity, generous daylight, and tactile natural wood surfaces designed for founder suites and creative leadership teams.",
    design_concept:
      "Executive focus through natural wood, clean industrial glazing, and acoustic calm.",
    materials_finishes: [
      "Solid Live-Edge Natural Timber Conference Table",
      "Full-Height Black Steel Architectural Glazing",
      "Minimalist Matte Black Linear Pendants",
      "Custom Acoustic Credenzas & Stone Accents",
    ],
    cover_image: "/images/project-office.jpg",
    cover_image_alt: "Luxury executive commercial office interior with solid timber conference table and greenery views",
    gallery_images: [
      { url: "/images/project-office.jpg", alt: "Executive studio conference room with wood table", caption: "Executive Studio — Solid wood conference table bathed in natural daylight." },
      { url: "/images/portfolio/details/Interior_Details_02.jpg", alt: "Fluted walnut, brass, and marble architectural junction", caption: "Material Craft — Fluted timber and brushed brass wall junction." },
    ],
    before_image: "",
    after_image: "",
    is_featured: false,
    status: "published",
    sort_order: 4,
    seo_title: "The Atelier Executive Office Interiors, Bengaluru | LuxevaCare",
    seo_description:
      "Refined commercial and executive office interior architecture in Bengaluru crafted by LuxevaCare.",
    canonical_url: "https://luxevacare.com/projects/atelier-executive-suite-lavelle-road",
    og_image: "/images/project-office.jpg",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "bespoke-teak-stone-vignette",
    title: "Material Detailing: Fluted Wood, Brass & Marble",
    subtitle: "Architectural Joinery & Tactile Finish Studies",
    category: "Residential",
    project_type: "Custom Furniture and Styling",
    location: "Jayanagar, Bengaluru",
    area_sqft: "Bespoke Craft Study",
    year: "2026",
    summary:
      "Intimate architectural studies celebrating precision junctions of fluted walnut, brushed aged brass inlay, book-matched veined marble, and warm grazing light.",
    description:
      "Great interiors are experienced at fingertip range. This material detailing archive highlights LuxevaCare's obsession with crisp brass shadow trims, continuous marble veining, and concealed warm grazing LEDs across residential joinery.",
    design_concept:
      "Millimetre-accurate material transitions where timber, metal, stone, and light meet effortlessly.",
    materials_finishes: [
      "Vertical Fluted Walnut & White Oak Millwork",
      "Brushed Aged Brass Inlay Profiles & Vessels",
      "Honed & Book-Matched Veined Marble",
      "Concealed 2700K Architectural Grazing LEDs",
    ],
    cover_image: "/images/portfolio/details/Interior_Details_01.jpg",
    cover_image_alt: "Close-up of fluted timber, brushed brass trim, veined marble, and concealed warm lighting",
    gallery_images: [
      { url: "/images/portfolio/details/Interior_Details_01.jpg", alt: "Fluted panel with brass trim and veined marble", caption: "Craft Detail I — Warm LED grazing over fluted timber and veined stone." },
      { url: "/images/portfolio/details/Interior_Details_02.jpg", alt: "Vertical fluted wood, brushed brass strip, and marble", caption: "Craft Detail II — Flush brushed brass transition strip between wood and marble." },
      { url: "/images/portfolio/details/Interior_Details_03.jpg", alt: "Luxury interior material detailing close-up", caption: "Craft Detail III — Curated finishes and tactile surface calibration." },
    ],
    before_image: "",
    after_image: "",
    is_featured: false,
    status: "published",
    sort_order: 5,
    seo_title: "Fluted Wood, Brass & Marble Interior Detailing | LuxevaCare Portfolio",
    seo_description:
      "Explore LuxevaCare's bespoke material detailing in Bengaluru—fluted timber, brushed brass inlays, and veined marble.",
    canonical_url: "https://luxevacare.com/projects/bespoke-teak-stone-vignette",
    og_image: "/images/portfolio/details/Interior_Details_01.jpg",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
];

export const DEFAULT_BLOG_POSTS: Omit<BlogPost, "id">[] = [
  {
    slug: "designing-for-bengaluru-daylight-natural-materials",
    title: "Designing for Bengaluru Daylight: How Natural Materials Shape Quiet Luxury",
    excerpt:
      "Why veined marble, fluted walnut, brushed brass, and soft indirect lighting elevate contemporary luxury apartments in Bengaluru.",
    content: `Bengaluru enjoys one of India's most nuanced daylight conditions—crisp morning light, bright overhead midday sun, and warm, filtered monsoon afternoons. When designing luxury home interiors in Bangalore, surface reflectivity and lighting warmth matter far more than surface ornament.

## Moving Beyond High-Gloss Finishes

High-gloss acrylics and polished synthetic tiles bounce glare harshly across a room, flattening architectural depth. In contrast, matte natural surfaces—such as honed marble, open-pore fluted walnut, and brushed aged brass—absorb and diffuse light softly. As the sun moves across your windows, the room shifts in tone without ever feeling stark.

## Pairing Timber, Marble, and Brushed Brass

A timeless material palette rarely relies on more than four foundational textures. In our studio, we frequently anchor spaces with warm neutral mineral walls, ground them with large-format honed stone flooring, introduce vertical rhythm through fluted walnut joinery, and finish tactile touchpoints in brushed brass.

## Designing for Climate Longevity

Authentic materiality also requires technical respect for Bengaluru's seasonal humidity. Moisture-resistant BWP-grade carcasses behind veneer shutters, properly sealed stone slabs, and concealed 2700K LED channels ensure your residence ages with dignity rather than fatigue.`,
    category: "Materiality & Craft",
    author_name: "LuxevaCare Editorial Studio",
    author_role: "Architecture & Design Desk",
    featured_image: "/images/portfolio/details/Interior_Details_01.jpg",
    featured_image_alt: "Close-up of fluted timber, brushed brass inlay, and veined marble",
    reading_time_minutes: 5,
    status: "published",
    published_at: nowIso,
    scheduled_for: null,
    seo_title: "Designing for Bengaluru Daylight with Natural Materials | LuxevaCare Journal",
    seo_description:
      "Explore how veined marble, fluted walnut, and brushed brass elevate luxury home interiors in Bangalore.",
    canonical_url: "https://luxevacare.com/journal/designing-for-bengaluru-daylight-natural-materials",
    og_image: "/images/portfolio/details/Interior_Details_01.jpg",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "architectural-modular-kitchen-guide-bangalore",
    title: "The Architectural Modular Kitchen: Balancing Minimalism with Indian Cooking",
    excerpt:
      "Practical spatial zoning, durable stone islands, and integrated appliance tower strategies for calm, high-performance modular kitchens.",
    content: `Homeowners across Bengaluru increasingly desire open, architectural kitchens that feel integrated with their living and dining spaces—yet Indian culinary routines demand heat resilience, generous prep surfaces, and smart utility separation.

## Separating Wet and Dry Zones

The secret to an effortlessly clean modular kitchen lies in intelligent zoning. By keeping heavy prep, dishwashing, and spice tempering in a well-ventilated utility zone, the primary waterfall island remains serene for daily dining, coffee rituals, and entertaining.

## Selecting Countertops That Endure

Honed quartzite or high-density architectural marble-look quartz delivers organic stone elegance alongside dependable stain and heat resistance under daily Indian cooking.

## Precision Hardware & Concealed Storage

Built-in oven towers, tall pull-out larders, and handleless matte cabinetry keep countertops clear. When paired with warm under-cabinet linear task lighting, the kitchen reads as tailored furniture rather than utilitarian cabinetry.`,
    category: "Kitchen Architecture",
    author_name: "LuxevaCare Editorial Studio",
    author_role: "Modular Engineering Desk",
    featured_image: "/images/portfolio/kitchens/Kitchens_01.jpg",
    featured_image_alt: "Minimalist luxury modular kitchen with waterfall marble island and walnut cabinetry",
    reading_time_minutes: 6,
    status: "published",
    published_at: nowIso,
    scheduled_for: null,
    seo_title: "Architectural Modular Kitchen Guide for Bangalore Homes | LuxevaCare Journal",
    seo_description:
      "How to plan a minimalist modular kitchen in Bangalore that balances refined architectural aesthetics with practical Indian cooking workflows.",
    canonical_url: "https://luxevacare.com/journal/architectural-modular-kitchen-guide-bangalore",
    og_image: "/images/portfolio/kitchens/Kitchens_01.jpg",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "complete-home-interior-planning-checklist",
    title: "Planning Complete Home Interiors: What to Finalize Before Site Work Begins",
    excerpt:
      "A calm, structured look at spatial layouts, MEP drawings, and material sign-offs that protect build quality and schedule clarity.",
    content: `Whether you are taking handover of a new apartment in Whitefield or renovating an independent residence in Indiranagar, the quality of the final home is decided long before carpentry begins on site.

## 1. Lock Spatial Circulation First

Resist selecting decorative light fixtures before finalizing furniture proportions and circulation corridors. Ensuring comfortable walkway clearances and clear sightlines creates immediate architectural calm.

## 2. Coordinate Electrical, HVAC, and Cove Lighting Early

Nothing disrupts a minimalist ceiling like unplanned wiring conduits or awkwardly placed AC ducts. Comprehensive false ceiling and MEP drawings align air-conditioning grilles, concealed curtain pelmets, and architectural cove lights into a single clean plane.

## 3. Approve Physical Material Samples Together

Screens distort undertones. Reviewing your marble slab, walnut veneer, brass hardware, and upholstery fabric side-by-side under natural daylight prevents costly mid-execution surprises.`,
    category: "Design Process",
    author_name: "LuxevaCare Editorial Studio",
    author_role: "Project Advisory Desk",
    featured_image: "/images/portfolio/apartments/Apartments_01.jpg",
    featured_image_alt: "Complete open-plan luxury apartment interior in Bengaluru",
    reading_time_minutes: 5,
    status: "published",
    published_at: nowIso,
    scheduled_for: null,
    seo_title: "Complete Home Interior Planning Checklist | LuxevaCare Journal",
    seo_description:
      "Essential architectural drawings, MEP coordination, and material approvals to finalize before starting home interior execution in Bangalore.",
    canonical_url: "https://luxevacare.com/journal/complete-home-interior-planning-checklist",
    og_image: "/images/portfolio/apartments/Apartments_01.jpg",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    slug: "walk-in-wardrobe-lighting-and-joinery-details",
    title: "The Art of the Walk-In Wardrobe: Joinery, Tinted Glass, and Warm Lighting",
    excerpt:
      "How thoughtful internal layouts, bronze-tinted glass, and 2700K vertical illumination elevate everyday dressing into a calm ritual.",
    content: `A well-designed wardrobe does more than store clothing—it simplifies the start and close of every day. Moving away from bulky solid shutters, modern dressing galleries use refined tinted glazing, warm walnut interiors, and tailored compartments.

## Tinted Glass for Quiet Visual Rhythm

Bronze-tinted glass shutters lighten the visual mass of floor-to-ceiling wardrobes while creating boutique depth. Paired with slender anodized dark bronze profiles, they lend architectural grace to master suites.

## Integrated 2700K Lighting

Motion-activated warm vertical LED profiles recessed cleanly into wardrobe side panels eliminate harsh overhead shadows, revealing true fabric tones without glare.

## Designing Around Real Wardrobes

Before fabricating a single shelf, we audit hanging heights for ethnic wear, tailored coats, and accessories alongside suede-lined drawers—ensuring every centimetre serves a clear purpose.`,
    category: "Bespoke Joinery",
    author_name: "LuxevaCare Editorial Studio",
    author_role: "Bespoke Millwork Desk",
    featured_image: "/images/portfolio/wardrobes/Wardrobes_01.jpg",
    featured_image_alt: "Bespoke walk-in wardrobe with tinted glass shutters and warm LED lighting",
    reading_time_minutes: 4,
    status: "published",
    published_at: nowIso,
    scheduled_for: null,
    seo_title: "Walk-In Wardrobe Joinery & Lighting Design | LuxevaCare Journal",
    seo_description:
      "Discover bespoke walk-in wardrobe design principles: tinted glass shutters, warm 2700K lighting, and tailored storage in Bangalore.",
    canonical_url: "https://luxevacare.com/journal/walk-in-wardrobe-lighting-and-joinery-details",
    og_image: "/images/portfolio/wardrobes/Wardrobes_01.jpg",
    robots_index: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
];

export const DEFAULT_SEO_PAGES: SeoPage[] = [
  {
    path: "/",
    page_name: "Home",
    seo_title: "LuxevaCare | Luxury Interior Designers in Bangalore & Turnkey Home Interiors",
    meta_description:
      "LuxevaCare is a luxury interior design and execution studio in Bangalore crafting architectural home interiors, bespoke modular kitchens, wardrobes, and refined offices.",
    canonical_url: "https://luxevacare.com",
    og_image: "/images/portfolio/apartments/Apartments_01.jpg",
    image_alt: "LuxevaCare luxury residential interior design in Bangalore",
    robots_index: true,
    structured_data_enabled: true,
    updated_at: nowIso,
  },
  {
    path: "/about",
    page_name: "About Us",
    seo_title: "About LuxevaCare | Architectural Interior Design Studio in Bangalore",
    meta_description:
      "Meet LuxevaCare—our architectural design philosophy, craftsmanship standards, and turnkey interior execution practice serving Bengaluru.",
    canonical_url: "https://luxevacare.com/about",
    og_image: "/images/portfolio/apartments/Apartments_03.jpg",
    image_alt: "LuxevaCare interior design studio in Bengaluru",
    robots_index: true,
    structured_data_enabled: true,
    updated_at: nowIso,
  },
  {
    path: "/services",
    page_name: "Services",
    seo_title: "Interior Design Services in Bangalore | Residential, Kitchen & Office | LuxevaCare",
    meta_description:
      "Explore LuxevaCare's full suite of interior design services in Bangalore: complete home interiors, modular kitchens, wardrobes, renovations, and executive offices.",
    canonical_url: "https://luxevacare.com/services",
    og_image: "/images/portfolio/details/Interior_Details_01.jpg",
    image_alt: "LuxevaCare bespoke interior design services and materials",
    robots_index: true,
    structured_data_enabled: true,
    updated_at: nowIso,
  },
  {
    path: "/projects",
    page_name: "Projects / Portfolio",
    seo_title: "Interior Design Portfolio & Projects in Bangalore | LuxevaCare",
    meta_description:
      "View LuxevaCare's architectural interior portfolio—residential living spaces, modular kitchens, bedroom suites, wardrobes, dining salons, and spa bathrooms in Bengaluru.",
    canonical_url: "https://luxevacare.com/projects",
    og_image: "/images/portfolio/living-rooms/Living_Rooms_01.jpg",
    image_alt: "LuxevaCare luxury interior design portfolio showcase",
    robots_index: true,
    structured_data_enabled: true,
    updated_at: nowIso,
  },
  {
    path: "/journal",
    page_name: "Design Journal",
    seo_title: "Design Journal | Architecture, Materials & Home Interiors | LuxevaCare",
    meta_description:
      "Insights from the LuxevaCare studio on natural interior materials, modular kitchen architecture, lighting, and planning home interiors in Bangalore.",
    canonical_url: "https://luxevacare.com/journal",
    og_image: "/images/portfolio/details/Interior_Details_01.jpg",
    image_alt: "LuxevaCare Design Journal editorial insights",
    robots_index: true,
    structured_data_enabled: true,
    updated_at: nowIso,
  },
  {
    path: "/contact",
    page_name: "Contact & Consultation",
    seo_title: "Contact LuxevaCare | Book an Interior Design Consultation in Bangalore",
    meta_description:
      "Schedule a private interior design consultation with LuxevaCare in Bengaluru. Connect for residential interiors, modular kitchens, renovations, or office design.",
    canonical_url: "https://luxevacare.com/contact",
    og_image: "/images/portfolio/apartments/Apartments_01.jpg",
    image_alt: "Schedule a private interior consultation with LuxevaCare Bengaluru",
    robots_index: true,
    structured_data_enabled: true,
    updated_at: nowIso,
  },
];
