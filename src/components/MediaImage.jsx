export default function MediaImage({ src, alt, className }) {
  const responsive =
    src.includes("res.cloudinary.com/") && src.includes("/image/upload/");
  const url = (w) =>
    responsive
      ? src.replace(
          "/image/upload/",
          "/image/upload/f_auto,q_auto,c_limit,w_" + w + "/",
        )
      : src;
  return (
    <img
      loading={className === "profile-photo" ? "eager" : "lazy"}
      className={className}
      src={url(960)}
      alt={alt}
      srcSet={
        responsive
          ? [240, 480, 960, 1440].map((w) => url(w) + " " + w + "w").join(", ")
          : undefined
      }
      sizes={
        className === "profile-photo"
          ? "100px"
          : "(max-width:760px) 90vw, 500px"
      }
    />
  );
}
