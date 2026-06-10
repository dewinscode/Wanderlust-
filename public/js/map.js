mapboxgl.accessToken = mapToken;
const map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/streets-v12',
    center: listing.geometry.coordinates,
    zoom: 9
});
// // Wanderlust marker
// const el = document.createElement('div');
// el.innerHTML = `
//   <div style="
//     width: 36px; height: 36px;
//     background: #1a1a1a;
//     border-radius: 50% 50% 50% 0;
//     transform: rotate(-45deg);
//     display: flex; align-items: center; justify-content: center;
//     box-shadow: 0 2px 8px rgba(0,0,0,0.35);
//     cursor: pointer;
//   ">
//     <svg style="transform:rotate(45deg)" width="20" height="20" viewBox="0 0 40 40" fill="none">
//       <circle cx="20" cy="20" r="15" stroke="#c4763a" stroke-width="1" stroke-dasharray="2 2" fill="none"/>
//       <polygon points="20,7 21.5,17 20,15 18.5,17" fill="#c4763a"/>
//       <polygon points="20,33 18.5,23 20,25 21.5,23" fill="#6b9e7a"/>
//       <polygon points="33,20 23,18.5 25,20 23,21.5" fill="#c4763a"/>
//       <polygon points="7,20 17,21.5 15,20 17,18.5" fill="#6b9e7a"/>
//       <circle cx="20" cy="20" r="2.5" fill="#fff"/>
//       <circle cx="20" cy="20" r="1" fill="#c4763a"/>
//     </svg>
//   </div>
// `;

const marker =new mapboxgl.Marker({ color:"red" })
    .setLngLat(listing.geometry.coordinates)
    .setPopup((() => {
        const popupContent = document.createElement("div");
        const heading = document.createElement("h4");
        const detail = document.createElement("p");
        heading.textContent = listing.location;
        detail.textContent = "Exact location provided after booking";
        popupContent.append(heading, detail);
        return new mapboxgl.Popup({ offset: 25 }).setDOMContent(popupContent);
    })())
    .addTo(map);
