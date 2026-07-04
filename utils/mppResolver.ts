export interface MPPInfo {
  riding: string;
  mppName: string;
  party: string;
  email: string;
}

const FSA_MAP: { [fsa: string]: MPPInfo } = {
  // Oakville
  'L6H': { riding: 'Oakville', mppName: 'Stephen Crawford', party: 'PC', email: 'stephen.crawford@pc.ola.org' },
  'L6J': { riding: 'Oakville', mppName: 'Stephen Crawford', party: 'PC', email: 'stephen.crawford@pc.ola.org' },
  'L6K': { riding: 'Oakville', mppName: 'Stephen Crawford', party: 'PC', email: 'stephen.crawford@pc.ola.org' },
  'L6L': { riding: 'Oakville', mppName: 'Stephen Crawford', party: 'PC', email: 'stephen.crawford@pc.ola.org' },
  'L6M': { riding: 'Oakville North-Burlington', mppName: 'Effie Triantafilopoulos', party: 'PC', email: 'effie.triantafilopoulos@pc.ola.org' },
  
  // Burlington
  'L7L': { riding: 'Burlington', mppName: 'Natalie Pierre', party: 'PC', email: 'natalie.pierre@pc.ola.org' },
  'L7M': { riding: 'Burlington', mppName: 'Natalie Pierre', party: 'PC', email: 'natalie.pierre@pc.ola.org' },
  'L7N': { riding: 'Burlington', mppName: 'Natalie Pierre', party: 'PC', email: 'natalie.pierre@pc.ola.org' },
  'L7P': { riding: 'Burlington', mppName: 'Natalie Pierre', party: 'PC', email: 'natalie.pierre@pc.ola.org' },
  'L7R': { riding: 'Burlington', mppName: 'Natalie Pierre', party: 'PC', email: 'natalie.pierre@pc.ola.org' },
  'L7S': { riding: 'Burlington', mppName: 'Natalie Pierre', party: 'PC', email: 'natalie.pierre@pc.ola.org' },
  'L7T': { riding: 'Burlington', mppName: 'Natalie Pierre', party: 'PC', email: 'natalie.pierre@pc.ola.org' },

  // Mississauga
  'L5A': { riding: 'Mississauga East-Cooksville', mppName: 'Kaleed Rasheed', party: 'PC', email: 'kaleed.rasheed@pc.ola.org' },
  'L5B': { riding: 'Mississauga Centre', mppName: 'Natalia Kusendova-Bashta', party: 'PC', email: 'natalia.kusendova@pc.ola.org' },
  'L5C': { riding: 'Mississauga Centre', mppName: 'Natalia Kusendova-Bashta', party: 'PC', email: 'natalia.kusendova@pc.ola.org' },
  'L5M': { riding: 'Mississauga-Streetsville', mppName: 'Nina Tangri', party: 'PC', email: 'nina.tangri@pc.ola.org' },
  'L5N': { riding: 'Mississauga-Streetsville', mppName: 'Nina Tangri', party: 'PC', email: 'nina.tangri@pc.ola.org' },
  'L5W': { riding: 'Mississauga-Malton', mppName: 'Deepak Anand', party: 'PC', email: 'deepak.anand@pc.ola.org' },

  // Markham
  'L3R': { riding: 'Markham-Unionville', mppName: 'Billy Pang', party: 'PC', email: 'billy.pang@pc.ola.org' },
  'L3S': { riding: 'Markham-Unionville', mppName: 'Billy Pang', party: 'PC', email: 'billy.pang@pc.ola.org' },
  'L6C': { riding: 'Markham-Unionville', mppName: 'Billy Pang', party: 'PC', email: 'billy.pang@pc.ola.org' },
  'L6E': { riding: 'Markham-Stouffville', mppName: 'Paul Calandra', party: 'PC', email: 'paul.calandra@pc.ola.org' },

  // Richmond Hill
  'L4C': { riding: 'Richmond Hill', mppName: 'Daisy Wai', party: 'PC', email: 'daisy.wai@pc.ola.org' },
  'L4S': { riding: 'Richmond Hill', mppName: 'Daisy Wai', party: 'PC', email: 'daisy.wai@pc.ola.org' },

  // Whitby & Oshawa
  'L1N': { riding: 'Whitby', mppName: 'Lorne Coe', party: 'PC', email: 'lorne.coe@pc.ola.org' },
  'L1P': { riding: 'Whitby', mppName: 'Lorne Coe', party: 'PC', email: 'lorne.coe@pc.ola.org' },
  'L1R': { riding: 'Whitby', mppName: 'Lorne Coe', party: 'PC', email: 'lorne.coe@pc.ola.org' },
  'L1G': { riding: 'Oshawa', mppName: 'Jennifer French', party: 'NDP', email: 'jfrench-co@ndp.on.ca' },

  // Toronto Core
  'M5V': { riding: 'Spadina-Fort York', mppName: 'Chris Glover', party: 'NDP', email: 'cglover-co@ndp.on.ca' },
  'M4Y': { riding: 'Toronto Centre', mppName: 'Kristyn Wong-Tam', party: 'NDP', email: 'KWong-Tam-CO@ndp.on.ca' },
  'M5T': { riding: 'Toronto Centre', mppName: 'Kristyn Wong-Tam', party: 'NDP', email: 'KWong-Tam-CO@ndp.on.ca' },
  'M4B': { riding: 'Beaches-East York', mppName: 'Mary-Margaret McMahon', party: 'Liberal', email: 'MMcMahon.mpp.co@liberal.ola.org' },
};

export const resolvePostalCode = (postalCode: string): MPPInfo => {
  const clean = postalCode.replace(/\s+/g, '').toUpperCase();
  if (clean.length < 3) {
    return { riding: 'Unknown Riding', mppName: 'General MPP Representative', party: 'Non-partisan', email: 'mpp@ontario.ca' };
  }
  
  const fsa = clean.substring(0, 3);
  if (FSA_MAP[fsa]) {
    return FSA_MAP[fsa];
  }

  // Generic fallback based on first letters (e.g. L = Halton/Peel/York, M = Toronto, K = Ottawa/Eastern)
  const region = fsa.charAt(0);
  if (region === 'L') {
    return { riding: 'Halton-York Region (Generic)', mppName: 'Stephen Crawford (Oakville rep)', party: 'PC', email: 'stephen.crawford@pc.ola.org' };
  } else if (region === 'M') {
    return { riding: 'Toronto Core (Generic)', mppName: 'Chris Glover (Spadina rep)', party: 'NDP', email: 'cglover-co@ndp.on.ca' };
  } else if (region === 'K') {
    return { riding: 'Ottawa Area (Generic)', mppName: 'Lucille Collard (Ottawa rep)', party: 'Liberal', email: 'lucille.collard@liberal.ola.org' };
  }

  return {
    riding: 'Ontario Electoral Riding',
    mppName: 'Ontario MPP Representative',
    party: 'Legislative Assembly',
    email: 'mpp@ontario.ca'
  };
};

export const generateMPPEmailBody = (mppName: string, riding: string, tollAmount: number, cameraFee: number): string => {
  return `Dear MPP ${mppName},

I am a resident of Ontario living in the ${riding} riding. I am writing to express my severe concern regarding the systemic financial burden imposed by the Highway 407 ETR toll rates. 

Recently, I logged a single commute toll charge of $${tollAmount.toFixed(2)}${cameraFee > 0 ? ` (which includes $${cameraFee.toFixed(2)} in video camera/photo fees)` : ''} for essential high-occupancy highway travel. 

The current toll rates discourage carpooling, escalate operational costs for daily commuters, and represent a structural failure in our public transportation network coordination. Casual carpooling is an essential utility for reducing emissions and traffic gridlock along the Greater Toronto Area (GTA) corridor, yet the high ETR toll rates actively punish commuters trying to share rides.

As my elected representative, I urge you to advocate for a public policy review of the 407 ETR concession agreement, push for peak-rate fee caps, and support structural exemptions or credits for verified high-occupancy vehicles (HOVs) trying to alleviate traffic on other congested provincial routes.

Thank you for your time and dedication to our community.

Sincerely,
An Ontario Commuter`;
};
