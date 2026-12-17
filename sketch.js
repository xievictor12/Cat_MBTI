/** Hand-drawn page frame. Stroke stays a fixed pixel width when the
 *  frame is stretched, and page content is clipped to the outer line. */
(function () {
    const OUTER = `M 3.6,2.4
      C 18,1.2 34,3.5 50,2.2
      C 67,0.8 83,3.3 96.4,2.6
      C 98.5,18 96.6,36 97.3,50
      C 98.1,68 96.5,85 96.8,97.3
      C 81,98.8 64,96.6 50,97.6
      C 33,98.6 16,96.8 3.3,97.2
      C 1.4,82 3.2,64 2.6,50
      C 1.9,32 3.8,14 3.6,2.4 Z`;

    const INNER = `M 5.4,4.6
      C 21,3.5 37,5.5 50,4.4
      C 66,3.2 82,5.2 94.6,4.8
      C 96,19 94.8,36 95.4,50
      C 96,67 94.7,84 95.1,95.2
      C 80,96.6 64,94.7 50,95.6
      C 34,96.5 18,94.8 5.2,95.2
      C 3.7,81 5.1,64 4.5,50
      C 3.9,33 5.6,16 5.4,4.6 Z`;

    const page = document.querySelector('.sketch-page');
    if (!page) return;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'sketch-frame');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `
        <defs>
            <clipPath id="sketch-clip" clipPathUnits="objectBoundingBox">
                <path transform="scale(0.01)" d="${OUTER}"/>
            </clipPath>
        </defs>
        <g fill="none" stroke="#8a91a2" stroke-linejoin="round" stroke-linecap="round">
            <path vector-effect="non-scaling-stroke" stroke-width="1.6" d="${OUTER}"/>
            <path vector-effect="non-scaling-stroke" stroke-width="0.7" d="${INNER}"/>
        </g>`;

    const clip = document.createElement('div');
    clip.className = 'sketch-clip';
    while (page.firstChild) clip.appendChild(page.firstChild);
    page.appendChild(clip);
    page.appendChild(svg);
})();
