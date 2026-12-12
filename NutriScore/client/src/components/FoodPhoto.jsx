import { useState } from "react";
import "./FoodPhoto.css";

/*
  Uses a public food-photo search endpoint.
  If the requested image cannot be loaded, a clear fallback is shown.
  For guaranteed, curated images later, add imageUrl fields to your
  MongoDB food and healthierAlternative schemas.
*/
function FoodPhoto({ name, className = "", alt }) {
  const [failed, setFailed] = useState(false);

  const imageUrl = name
    ? `https://loremflickr.com/960/640/${encodeURIComponent(name)},food`
    : "";

  return (
    <div className={`nutri-food-photo ${className}`}>
      {!failed && imageUrl ? (
        <img
          src={imageUrl}
          alt={alt || `${name} food`}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="nutri-food-photo-fallback">
          <span aria-hidden="true">🥗</span>
          <p>Image unavailable</p>
        </div>
      )}
    </div>
  );
}

export default FoodPhoto;
