# Design reconstruction references

Research for `experiment/design-refresh`. These are visual and structural references. No source code or assets were copied into this project.

| Repository | Useful pattern | Applied here |
| --- | --- | --- |
| [Travello](https://github.com/hakangokdev/travello) | Destination-led travel landing page and responsive booking entry | Kept the destination video and prominent route action |
| [Globetrotter](https://github.com/pavich5/Travel-Agency) | Searchable offers and trip details | Kept searchable cards and clear price hierarchy |
| [Remarque](https://github.com/williamzujkowski/remarque) | Typography-first editorial tokens | Kept consistent type and spacing tokens |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | Composable components with accessible interaction states | Preserved native links, buttons, dialogs and visible focus |
| [React Bits](https://github.com/DavidHDev/react-bits) | Selective motion and interactive accents | Wrote lightweight scroll reveals with no new dependency |
| [midnight-lite](https://github.com/vilqor/midnight-lite) | Floating dark navigation and soft lighting | Dark translucent navigation and soft background light |
| [Lumen](https://github.com/MiddleSugar7000/lumen-saas-landing-page-template) | Cinematic scroll transitions | Restrained scroll entrances without its GSAP stack |

## Current art direction

The first alpine field guide experiment was rejected. The current prototype uses Leonardo.Ai's [public brand description](https://leonardo.ai/news/leonardo-ai-yours-to-create) and [design study](https://opendesign.cc/en/sites/leonardo-ai) as references for expressive type, immersive photography, violet light, rounded cards and restrained motion. [midnight-lite](https://github.com/vilqor/midnight-lite) informed the floating dark navigation treatment; [React Bits](https://github.com/DavidHDev/react-bits) and [Lumen](https://github.com/MiddleSugar7000/lumen-saas-landing-page-template) informed motion restraint. The code and visuals remain original to this project. Existing tour information, travel photography and 3D scenes remain the content.

The hero title reveals in a writing-like sweep. Catalog and supporting blocks enter on scroll using IntersectionObserver. Reduced-motion users receive static content. Georgian, English and Arabic retain their existing content and RTL behavior.

The redesign reuses project imagery, video, 3D models and business logic. Before a production release, review the complete public site on physical phones and with keyboard and screen reader.
