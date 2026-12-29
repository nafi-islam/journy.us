// two short facts about each state, shown on the postcard at the end of a game
// every fact was checked against the exact sentence on the page it links to. to add or change one:
// - open the source and read it. only official sources (facts.test.ts has the list)
// - keep it 140 characters or fewer, in your own words, and true for years (no populations or records
//   that can be broken)
// - comparisons like "the lowest high point of any state" were checked against the whole table

export interface StateFact {
	text: string;
	source: string;
	url: string;
}

// the day every link was opened and read
export const FACTS_CHECKED = '2026-12-26';

export const stateFacts: Record<string, StateFact[]> = {
	Alabama: [
		{
			text: 'the Little River is a rare one: it flows on top of a mountain for almost its whole length.',
			source: 'national park service',
			url: 'https://www.nps.gov/liri/learn/historyculture/index.htm'
		},
		{
			text: 'the first African American military pilots, the Tuskegee Airmen, started their flight training here.',
			source: 'national park service',
			url: 'https://www.nps.gov/tuai/index.htm'
		}
	],
	Arizona: [
		{
			text: 'the Grand Canyon follows the Colorado River for 277 miles and is 18 miles across at its widest.',
			source: 'national park service',
			url: 'https://www.nps.gov/grca/learn/nature/index.htm'
		},
		{
			text: 'a saguaro cactus grows only 1 to 1.5 inches in its first eight years.',
			source: 'national park service',
			url: 'https://www.nps.gov/sagu/faqs.htm'
		}
	],
	Arkansas: [
		{
			text: "the Buffalo River became the country's first national river in 1972.",
			source: 'national park service',
			url: 'https://www.nps.gov/buff/learn/index.htm'
		},
		{
			text: 'rain that sinks into the ground at Hot Springs comes back up about 4,400 years later, at 143°F.',
			source: 'national park service',
			url: 'https://www.nps.gov/hosp/learn/nature/hotsprings.htm'
		}
	],
	California: [
		{
			text: 'the highest and lowest points in the lower 48, Mount Whitney and Death Valley, are both in Inyo County.',
			source: 'usgs',
			url: 'https://www.usgs.gov/educational-resources/highest-and-lowest-elevations'
		},
		{
			text: 'the General Sherman Tree is the largest tree in the world, measured by volume.',
			source: 'national park service',
			url: 'https://www.nps.gov/seki/learn/nature/largest-trees-in-world.htm'
		}
	],
	Colorado: [
		{
			text: 'the tallest sand dunes in North America are here, far from any ocean.',
			source: 'national park service',
			url: 'https://www.nps.gov/grsa/faqs.htm'
		},
		{
			text: "Colorado's lowest point is still 3,315 feet up. no other state's lowest point is that high.",
			source: 'usgs',
			url: 'https://www.usgs.gov/educational-resources/highest-and-lowest-elevations'
		}
	],
	Connecticut: [
		{
			text: "Connecticut's highest point isn't a peak. it's on the side of Mount Frissell, at the state line.",
			source: 'usgs',
			url: 'https://www.usgs.gov/educational-resources/highest-and-lowest-elevations'
		},
		{
			text: 'Weir Farm is the only national park dedicated to American Impressionist painting.',
			source: 'national park service',
			url: 'https://www.nps.gov/wefa/learn/index.htm'
		}
	],
	Delaware: [
		{
			text: 'Delaware was the first state to ratify the U.S. Constitution.',
			source: 'national park service',
			url: 'https://www.nps.gov/frst/index.htm'
		},
		{
			text: "Delaware's highest point is just 448 feet up, on Ebright Road at the Pennsylvania line.",
			source: 'usgs',
			url: 'https://www.usgs.gov/educational-resources/highest-and-lowest-elevations'
		}
	],
	Florida: [
		{
			text: 'Castillo de San Marcos in St. Augustine is the oldest masonry fort in the continental United States.',
			source: 'national park service',
			url: 'https://www.nps.gov/casa/index.htm'
		},
		{
			text: "Florida's highest point is only 345 feet up, the lowest high point of any state.",
			source: 'usgs',
			url: 'https://www.usgs.gov/educational-resources/highest-and-lowest-elevations'
		}
	],
	Georgia: [
		{
			text: 'people have lived at Ocmulgee Mounds for more than 12,000 years.',
			source: 'national park service',
			url: 'https://www.nps.gov/ocmu/learn/historyculture/index.htm'
		},
		{
			text: "the Appalachian Trail's southern end is here, on Springer Mountain.",
			source: 'national park service',
			url: 'https://www.nps.gov/articles/nps-geodiversity-atlas-appalachian-national-scenic-trail-ct-ga-ma-md-me-nc-nh-nj-ny-pa-tn-va-vt-wv.htm'
		}
	],
	Idaho: [
		{
			text: 'Apollo 14 astronauts came to Craters of the Moon in 1969 to study its volcanic rock.',
			source: 'national park service',
			url: 'https://www.nps.gov/crmo/faqs.htm'
		},
		{
			text: 'more than 20 complete skeletons of an early horse, 3 to 4 million years old, were found at Hagerman.',
			source: 'national park service',
			url: 'https://www.nps.gov/hafo/learn/historyculture/index.htm'
		}
	],
	Illinois: [
		{
			text: 'the only home Abraham Lincoln ever owned is in Springfield.',
			source: 'national park service',
			url: 'https://www.nps.gov/liho/index.htm'
		},
		{
			text: 'Pullman, in Chicago, was one of the first planned industrial towns in the country.',
			source: 'national park service',
			url: 'https://www.nps.gov/pull/learn/historyculture/index.htm'
		}
	],
	Indiana: [
		{
			text: 'Abraham Lincoln grew up here. he lived in Indiana for fourteen years.',
			source: 'national park service',
			url: 'https://www.nps.gov/libo/learn/index.htm'
		},
		{
			text: 'Indiana Dunes is one of the most diverse national parks, with more than 1,900 kinds of plants and animals.',
			source: 'national park service',
			url: 'https://www.nps.gov/indu/faqs.htm'
		}
	],
	Iowa: [
		{
			text: 'Native Americans built earth mounds here in the shapes of birds, bears, bison and turtles.',
			source: 'national park service',
			url: 'https://www.nps.gov/efmo/learn/historyculture/effigy-moundbuilders.htm'
		},
		{
			text: 'Herbert Hoover, the 31st president, was born in a cottage in West Branch.',
			source: 'national park service',
			url: 'https://www.nps.gov/heho/faqs.htm'
		}
	],
	Kansas: [
		{
			text: 'tallgrass prairie once covered 170 million acres. less than 4% is left, most of it in the Flint Hills.',
			source: 'national park service',
			url: 'https://www.nps.gov/tapr/index.htm'
		},
		{
			text: 'Nicodemus is the oldest remaining Black settlement west of the Mississippi River.',
			source: 'national park service',
			url: 'https://www.nps.gov/nico/index.htm'
		}
	],
	Kentucky: [
		{
			text: 'Mammoth Cave is the longest known cave system in the world, with more than 420 miles mapped so far.',
			source: 'national park service',
			url: 'https://www.nps.gov/maca/faqs.htm'
		},
		{
			text: 'Abraham Lincoln was born in a one-room log cabin here in 1809.',
			source: 'national park service',
			url: 'https://www.nps.gov/abli/learn/historyculture/index.htm'
		}
	],
	Louisiana: [
		{
			text: 'New Orleans is known as the birthplace of jazz.',
			source: 'national park service',
			url: 'https://www.nps.gov/jazz/planyourvisit/basicinfo.htm'
		},
		{
			text: "Louisiana's lowest point is in New Orleans, 8 feet below sea level.",
			source: 'usgs',
			url: 'https://www.usgs.gov/educational-resources/highest-and-lowest-elevations'
		}
	],
	Maine: [
		{
			text: "the Appalachian Trail's northern end is here, on Mount Katahdin.",
			source: 'national park service',
			url: 'https://www.nps.gov/articles/nps-geodiversity-atlas-appalachian-national-scenic-trail-ct-ga-ma-md-me-nc-nh-nj-ny-pa-tn-va-vt-wv.htm'
		},
		{
			text: 'Acadia has the highest rocky headlands on the Atlantic coast of the United States.',
			source: 'national park service',
			url: 'https://www.nps.gov/acad/index.htm'
		}
	],
	Maryland: [
		{
			text: 'the defense of Fort McHenry in Baltimore inspired the national anthem.',
			source: 'national park service',
			url: 'https://www.nps.gov/fomc/index.htm'
		},
		{
			text: 'the C&O Canal is 184.5 miles long and took 22 years to build.',
			source: 'national park service',
			url: 'https://www.nps.gov/choh/faqs.htm'
		}
	],
	Massachusetts: [
		{
			text: 'Boston Light is the oldest light station in the country.',
			source: 'national park service',
			url: 'https://www.nps.gov/boha/index.htm'
		},
		{
			text: "the country's first national armory was in Springfield. it made weapons for 174 years.",
			source: 'national park service',
			url: 'https://www.nps.gov/spar/faqs.htm'
		}
	],
	Michigan: [
		{
			text: 'about 40% of Michigan is water, most of it in the Great Lakes.',
			source: 'census bureau',
			url: 'https://www.census.gov/geographies/reference-files/2010/geo/state-area.html'
		},
		{
			text: 'the study of wolves and moose on Isle Royale is the longest of its kind in the world.',
			source: 'national park service',
			url: 'https://www.nps.gov/isro/learn/nature/index.htm'
		}
	],
	Minnesota: [
		{
			text: "the Mississippi River starts at Lake Itasca, where it's narrow and shallow enough to walk across.",
			source: 'national park service',
			url: 'https://www.nps.gov/miss/learn/nature/index.htm'
		},
		{
			text: 'some of the rock in Voyageurs National Park is 2.7 billion years old.',
			source: 'national park service',
			url: 'https://www.nps.gov/voya/learn/nature/index.htm'
		}
	],
	Mississippi: [
		{
			text: 'the Natchez Trace Parkway starts here and runs 444 miles to near Nashville.',
			source: 'national park service',
			url: 'https://www.nps.gov/natr/faqs.htm'
		},
		{
			text: 'the siege of Vicksburg lasted 47 days in the Civil War.',
			source: 'national park service',
			url: 'https://www.nps.gov/vick/learn/historyculture/index.htm'
		}
	],
	Missouri: [
		{
			text: 'the Gateway Arch is exactly as wide as it is tall: 630 feet.',
			source: 'national park service',
			url: 'https://www.nps.gov/jeff/faqs.htm'
		},
		{
			text: 'the Ozark National Scenic Riverways was the first national park area made to protect a river system.',
			source: 'national park service',
			url: 'https://www.nps.gov/ozar/index.htm'
		}
	],
	Montana: [
		{
			text: 'rain that falls on Triple Divide Peak can end up in the Pacific, Hudson Bay or the Gulf of Mexico.',
			source: 'national park service',
			url: 'https://www.nps.gov/places/triple-divide-exhibit-geology-tour.htm'
		},
		{
			text: 'the Grant-Kohrs Ranch was once the center of a 10 million acre cattle empire.',
			source: 'national park service',
			url: 'https://www.nps.gov/grko/index.htm'
		}
	],
	Nebraska: [
		{
			text: 'the very first homestead claim in the country was filed here, on January 1, 1863.',
			source: 'national park service',
			url: 'https://www.nps.gov/home/faqs.htm'
		},
		{
			text: 'the spiral "devil\'s corkscrews" at Agate Fossil Beds are the burrows of an ancient beaver.',
			source: 'national park service',
			url: 'https://www.nps.gov/agfo/learn/nature/mammalfossils.htm'
		}
	],
	Nevada: [
		{
			text: 'the bristlecone pines in Great Basin National Park can live for thousands of years.',
			source: 'national park service',
			url: 'https://www.nps.gov/grba/planyourvisit/identifying-bristlecone-pines.htm'
		},
		{
			text: 'Lake Mead, shared with Arizona, is the largest reservoir in the United States.',
			source: 'national park service',
			url: 'https://www.nps.gov/lake/planyourvisit/frequently-asked-questions.htm'
		}
	],
	'New Hampshire': [
		{
			text: 'a gust of 231 miles per hour was measured on top of Mount Washington in 1934.',
			source: 'usgs',
			url: 'https://www.usgs.gov/media/images/new-hampshire-landsat-state-mosaic'
		},
		{
			text: 'the home and studio of sculptor Augustus Saint-Gaudens is now a national park here.',
			source: 'national park service',
			url: 'https://www.nps.gov/saga/index.htm'
		}
	],
	'New Jersey': [
		{
			text: "Paterson was founded in 1792 as the country's first planned industrial city.",
			source: 'national park service',
			url: 'https://www.nps.gov/pagr/index.htm'
		},
		{
			text: 'Thomas Edison invented the first phonograph at his lab in Menlo Park.',
			source: 'national park service',
			url: 'https://www.nps.gov/edis/faqs.htm'
		}
	],
	'New Mexico': [
		{
			text: 'White Sands is the largest gypsum dunefield in the world.',
			source: 'national park service',
			url: 'https://www.nps.gov/whsa/index.htm'
		},
		{
			text: 'more than 119 caves are hidden under the desert at Carlsbad Caverns.',
			source: 'national park service',
			url: 'https://www.nps.gov/cave/index.htm'
		}
	],
	'New York': [
		{
			text: 'the Statue of Liberty is 305 feet tall with its base, about the height of a 22-story building.',
			source: 'national park service',
			url: 'https://www.nps.gov/stli/faqs.htm'
		},
		{
			text: "the first women's rights convention was held in Seneca Falls in July 1848.",
			source: 'national park service',
			url: 'https://www.nps.gov/wori/index.htm'
		}
	],
	'North Carolina': [
		{
			text: "the Wright brothers' first flight, in 1903, covered only about 120 feet.",
			source: 'national park service',
			url: 'https://www.nps.gov/wrbr/learn/historyculture/thefirstflight.htm'
		},
		{
			text: 'in 1999 the Cape Hatteras lighthouse was moved 2,900 feet to save it from the sea.',
			source: 'national park service',
			url: 'https://www.nps.gov/caha/learn/historyculture/movingthelighthouse.htm'
		}
	],
	'North Dakota': [
		{
			text: 'Theodore Roosevelt first came here in 1883 to hunt bison. a national park now carries his name.',
			source: 'national park service',
			url: 'https://www.nps.gov/thro/index.htm'
		},
		{
			text: 'you can still see the round marks of earthlodges in the ground at Knife River.',
			source: 'national park service',
			url: 'https://www.nps.gov/knri/learn/nature/index.htm'
		}
	],
	Ohio: [
		{
			text: 'nearly 2,000 years ago, Native Americans built dozens of huge mounds and earth walls in southern Ohio.',
			source: 'national park service',
			url: 'https://www.nps.gov/hocu/index.htm'
		},
		{
			text: 'the Wright brothers mastered controlled flight at Huffman Prairie, near Dayton, in 1904 and 1905.',
			source: 'national park service',
			url: 'https://www.nps.gov/daav/learn/historyculture/huffman-prairie-flying-field.htm'
		}
	],
	Oklahoma: [
		{
			text: "Oklahoma once had its own national park, called Platt. it's now part of Chickasaw National Recreation Area.",
			source: 'national park service',
			url: 'https://www.nps.gov/chic/index.htm'
		},
		{
			text: 'from Black Mesa down to the Little River, Oklahoma drops more than 4,600 feet.',
			source: 'usgs',
			url: 'https://www.usgs.gov/educational-resources/highest-and-lowest-elevations'
		}
	],
	Oregon: [
		{
			text: 'Crater Lake is the deepest lake in the United States, at 1,943 feet.',
			source: 'national park service',
			url: 'https://www.nps.gov/crla/faqs.htm'
		},
		{
			text: 'the fossils at John Day cover more than 35 million years of plants and animals.',
			source: 'national park service',
			url: 'https://www.nps.gov/joda/planyourvisit/basicinfo.htm'
		}
	],
	Pennsylvania: [
		{
			text: 'the Declaration of Independence and the U.S. Constitution were signed in the same building in Philadelphia.',
			source: 'national park service',
			url: 'https://www.nps.gov/inde/index.htm'
		},
		{
			text: 'Pennsylvania has no ocean coast, but its lowest point, on the Delaware River, is at sea level.',
			source: 'usgs',
			url: 'https://www.usgs.gov/educational-resources/highest-and-lowest-elevations'
		}
	],
	'Rhode Island': [
		{
			text: 'Rhode Island is the smallest state. more than 170 of them would fit inside Texas.',
			source: 'census bureau',
			url: 'https://www.census.gov/geographies/reference-files/2010/geo/state-area.html'
		},
		{
			text: 'Touro Synagogue in Newport, dedicated in 1763, is the oldest synagogue building in the country.',
			source: 'national park service',
			url: 'https://www.nps.gov/tosy/learn/index.htm'
		}
	],
	'South Carolina': [
		{
			text: 'the first shots of the Civil War were fired at Fort Sumter on April 12, 1861.',
			source: 'national park service',
			url: 'https://www.nps.gov/fosu/learn/historyculture/index.htm'
		},
		{
			text: 'Congaree protects the largest old-growth bottomland hardwood forest left in the southeast.',
			source: 'national park service',
			url: 'https://www.nps.gov/cong/index.htm'
		}
	],
	'South Dakota': [
		{
			text: '90% of Mount Rushmore was carved with dynamite.',
			source: 'national park service',
			url: 'https://www.nps.gov/moru/learn/historyculture/carving-history.htm'
		},
		{
			text: "ancient horses and rhinos once roamed the Badlands, now one of the world's richest fossil beds.",
			source: 'national park service',
			url: 'https://www.nps.gov/badl/index.htm'
		}
	],
	Tennessee: [
		{
			text: 'the Great Smoky Mountains are called the salamander capital of the world, with 31 species.',
			source: 'national park service',
			url: 'https://www.nps.gov/grsm/faqs.htm'
		},
		{
			text: 'Kuwohi, 6,643 feet up, is the highest peak in Great Smoky Mountains National Park.',
			source: 'national park service',
			url: 'https://www.nps.gov/grsm/faqs.htm'
		}
	],
	Texas: [
		{
			text: 'Padre Island is the longest stretch of undeveloped barrier island in the world.',
			source: 'national park service',
			url: 'https://www.nps.gov/pais/learn/nature/index.htm'
		},
		{
			text: 'the Guadalupe Mountains are a fossil reef. about 265 million years ago, they were under a warm sea.',
			source: 'national park service',
			url: 'https://www.nps.gov/gumo/learn/nature/index.htm'
		}
	],
	Utah: [
		{
			text: 'Arches National Park has more than 2,000 natural stone arches.',
			source: 'national park service',
			url: 'https://www.nps.gov/arch/index.htm'
		},
		{
			text: "Natural Bridges became the world's first International Dark Sky Park in 2007.",
			source: 'national park service',
			url: 'https://www.nps.gov/nabr/index.htm'
		}
	],
	Vermont: [
		{
			text: 'Vermont was the first state to join after the original thirteen, on March 4, 1791.',
			source: 'library of congress',
			url: 'https://guides.loc.gov/vermont-local-history-genealogy'
		},
		{
			text: 'the Mount Tom Forest is the oldest continuously managed scientific forest in the country.',
			source: 'national park service',
			url: 'https://www.nps.gov/mabi/index.htm'
		}
	],
	Virginia: [
		{
			text: 'Jamestown was founded in 1607, thirteen years before Plymouth.',
			source: 'national park service',
			url: 'https://www.nps.gov/jame/faqs.htm'
		},
		{
			text: 'the last major battle of the Revolutionary War was fought at Yorktown in 1781.',
			source: 'national park service',
			url: 'https://www.nps.gov/yonb/index.htm'
		}
	],
	Washington: [
		{
			text: 'Mount Rainier is the most glaciated peak in the lower 48 states.',
			source: 'national park service',
			url: 'https://www.nps.gov/mora/index.htm'
		},
		{
			text: "Olympic's rain forest gets 12 to 14 feet of rain every year.",
			source: 'national park service',
			url: 'https://www.nps.gov/olym/learn/nature/temperate-rain-forests.htm'
		}
	],
	'West Virginia': [
		{
			text: 'West Virginia became a state on June 20, 1863, in the middle of the Civil War.',
			source: 'west virginia culture',
			url: 'https://wvculture.org/explore/wv-independence-hall/'
		},
		{
			text: 'despite its name, the New River is one of the oldest rivers on the continent.',
			source: 'national park service',
			url: 'https://www.nps.gov/neri/index.htm'
		}
	],
	Wisconsin: [
		{
			text: 'the Ice Age Trail runs about 1,200 miles, roughly along the edge of the last great glacier.',
			source: 'national park service',
			url: 'https://www.nps.gov/iatr/faqs.htm'
		},
		{
			text: 'the Apostle Islands have the largest collection of lighthouses in the National Park System.',
			source: 'national park service',
			url: 'https://www.nps.gov/apis/index.htm'
		}
	],
	Wyoming: [
		{
			text: 'Yellowstone became the first national park on March 1, 1872.',
			source: 'national park service',
			url: 'https://www.nps.gov/yell/index.htm'
		},
		{
			text: 'Devils Tower became the first national monument in 1906.',
			source: 'national park service',
			url: 'https://www.nps.gov/deto/faqs.htm'
		}
	]
};
