/** /images/* are cropped from the supplied shop-design picture. The rest is demo photography (Unsplash License). Swap for the shop's own photos in Admin > Gallery / Services. */
const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=70&w=1400`;
export const IMAGES = {
  hero: "/images/shop-lit.jpg",
  chair: "/images/poster-chair.jpg",
  interior: "/images/shop-mirrors.jpg",
  interiorDim: "/images/shop-mural.jpg",
  tools: "/images/shop-station.jpg",
  scissors: u("1647140655214-e4a2d914971f"), // scissor cut
  haircut: u("1605497788044-5a32c7078486"), // barber styling hair
  thinning: u("1657105052497-f996284ffff8"), // scissors and comb trim
  razor: u("1599351431202-1e0f0137899a"), // straight razor
  beard: u("1599011176306-4a96f1516d4d"), // beard trim
  beardProfile: u("1630827020718-3433092696e7"), // beard profile
  fade: u("1635273051937-a0ddef9573b6"), // haircut by barber
  fade2: u("1705976062088-5433328c2dcd"), // barbershop haircut
  kids: u("1521490878864-a50e9fcb5718"), // boy's haircut portrait
  chairs: "/images/shop-chairs.jpg",
  storyChair: "/images/story-red-chair.jpg",
  lounge: "/images/room-lounge.jpg",
  wash: "/images/room-wash.jpg",
  portraits: "/images/room-portraits.jpg",
  floor: "/images/room-floor.jpg",
  sign: "/images/shop-sign.jpg",
  products: u("1776105609708-3d8908ab4dc2"), // hair care products on shelves
  colour: u("1554519515-242161756769"), // multicoloured hairstyle
};
