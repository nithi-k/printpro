/** Image, or a light-gray "photo coming soon" frame when src is empty. */
export default function Photo({ src, alt, className }: { src: string; alt: string; className: string }) {
  return src ? (
    <img src={src} alt={alt} loading="lazy" className={`${className} object-cover`} />
  ) : (
    <div className={`${className} grid place-items-center bg-[linear-gradient(180deg,#ececef,#d6d6db)]`} aria-hidden>
      <span className="micro font-bold text-black/25">PHOTO COMING SOON</span>
    </div>
  );
}
