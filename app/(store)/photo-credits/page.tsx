import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Photo credits' };

// These licences ask for credit, so keep each line for as long as its photo is used.
const PHOTOS = [
  [
    "Four leaves clover",
    "Steven Shigeo Yamada",
    "https://www.flickr.com/photos/33718998@N02/3446836387"
  ],
  [
    "cup of coffee",
    "Markus Spiske",
    "https://www.flickr.com/photos/markusspiske/14210778800"
  ],
  [
    "Herbs",
    "Family O'Abé",
    "https://www.flickr.com/photos/oabe/5822109841"
  ],
  [
    "droplets",
    "Kalyan Chakravarthy",
    "https://www.flickr.com/photos/kalyan02/5694186615"
  ],
  [
    "handmade soap - castile shampoo bars",
    "Kim",
    "https://www.flickr.com/photos/mommyknows/7468313382"
  ],
  [
    "Mint 28Jun09",
    "Murugananth C",
    "https://www.flickr.com/photos/murugananthc/3669177358"
  ],
  [
    "Leaf texture",
    "William",
    "https://www.flickr.com/photos/wikiwill/8418781101"
  ],
  [
    "White King protea, Table Mountain National Park",
    "flowcomm",
    "https://www.flickr.com/photos/flowcomm/14094536354"
  ],
  [
    "Misty Road",
    "Rob and Stephanie Levy",
    "https://www.flickr.com/photos/robandstephanielevy/2121725071"
  ],
  [
    "Descending the valley",
    "Damien du Toit",
    "https://www.flickr.com/photos/coda/408776460"
  ],
  [
    "Mist & Trees",
    "Pradeep Kumbhashi",
    "https://www.flickr.com/photos/kpradeep/4585762037"
  ],
  [
    "Dorset mist",
    "Nick Saltmarsh",
    "https://www.flickr.com/photos/nsalt/3030564938"
  ]
];

export default function PhotoCredits() {
  return (
    <div className="page pt-10 sm:pt-16 pb-24">
      <h1 className="display mb-6">Photo credits</h1>
      <p className="text-soft mb-10 max-w-[60ch]">Thank you to the photographers below. Their photos are used under the <a className="link" href="https://creativecommons.org/licenses/by/2.0/">Creative Commons Attribution 2.0 licence</a>, and some have been cropped or lightened.</p>
      <ul className="divide-y divide-line border-y border-line">
        {PHOTOS.map(([title, author, url]) => <li key={url} className="py-3"><a className="link" href={url}>{title}</a> by {author}</li>)}
      </ul>
      <p className="mt-10 text-soft max-w-[60ch]">The photos of Splina on wet stone, on the beach and with two friends were made with AI from a picture of the real bottle. The people in them are not customers.</p>
    </div>
  );
}
