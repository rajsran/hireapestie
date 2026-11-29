export type Suburb = {
  slug: string;
  name: string;
  region: string;
  tagline: string;
  intro: string;
  nearbyAreas: string[];
  heroImage?: string;
};

export const SUBURBS: Suburb[] = [
  {
    slug: "melbourne",
    name: "Melbourne",
    region: "Greater Melbourne, VIC",
    tagline: "Fast, eco-friendly pest control across every Melbourne suburb.",
    intro:
      "From the CBD to the outer suburbs, Hire a Pestie keeps Melbourne homes and businesses pest-free. Our licensed technicians handle termites, rodents, cockroaches, bed bugs, ants, spiders and more — with family and pet-safe treatments, and a guarantee to back every job.",
    nearbyAreas: [
      "Werribee", "Point Cook", "Hoppers Crossing", "Tarneit", "Truganina",
      "Sunshine", "Footscray", "Essendon", "Preston", "Coburg",
      "Brunswick", "Richmond", "St Kilda", "Dandenong", "Frankston",
      "Ringwood", "Box Hill", "Doncaster", "Craigieburn", "Epping",
    ],
  },
  {
    slug: "geelong",
    name: "Geelong",
    region: "Geelong, VIC",
    tagline: "Trusted pest control for Geelong homes, businesses and new builds.",
    intro:
      "Hire a Pestie provides fast, affordable pest control across Geelong and the Bellarine Peninsula. Whether it's termite protection for a new build, a full residential treatment, or an urgent commercial job, our licensed team is only a phone call away.",
    nearbyAreas: [
      "Newtown", "Belmont", "Highton", "Grovedale", "Waurn Ponds",
      "Lara", "Corio", "Norlane", "Ocean Grove", "Barwon Heads",
      "Torquay", "Leopold", "Drysdale", "Bell Park", "Herne Hill",
    ],
  },
  {
    slug: "bendigo",
    name: "Bendigo",
    region: "Bendigo, VIC",
    tagline: "Bendigo's local experts in pest inspection and termite protection.",
    intro:
      "From heritage homes in central Bendigo to new estates in Strathfieldsaye and Maiden Gully, Hire a Pestie delivers thorough pest inspections and effective, eco-friendly treatments. We cover residential, commercial and pre-construction termite work right across the Bendigo region.",
    nearbyAreas: [
      "Kangaroo Flat", "Strathfieldsaye", "Maiden Gully", "Eaglehawk",
      "Epsom", "Golden Square", "White Hills", "Spring Gully",
      "California Gully", "Jackass Flat", "Junortoun", "Huntly",
    ],
  },
  {
    slug: "ballarat",
    name: "Ballarat",
    region: "Ballarat, VIC",
    tagline: "Reliable pest control for Ballarat homes and businesses.",
    intro:
      "Ballarat's climate makes it a magnet for termites, rodents and seasonal pests. Hire a Pestie offers scheduled treatments, one-off emergency callouts and complete pre-construction termite barriers — backed by our Party-Pooping Pests, Be Gone! guarantee.",
    nearbyAreas: [
      "Ballarat East", "Ballarat Central", "Sebastopol", "Wendouree",
      "Delacombe", "Alfredton", "Mount Pleasant", "Buninyong",
      "Lake Wendouree", "Mount Clear", "Miners Rest", "Lucas",
    ],
  },
];

export function getSuburb(slug: string): Suburb | undefined {
  return SUBURBS.find((s) => s.slug === slug);
}
