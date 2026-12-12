# Waterloo Explorer exterior survey

[Play the game](https://ryanahowe.com/waterloo/) · Field of view, sources and test notes reviewed 11 December 2026

This is an unofficial outdoor simulation. A campus visitor should use [Waterloo's campus map](https://uwaterloo.ca/map/) and current site notices for directions, accessibility information and closures. The game depicts leaf-on vegetation and a specific construction phase. The historical Davis option restores an earlier bridge configuration inside the current campus.

| Area | Exterior checks and sources |
| --- | --- |
| [Math and science](math.md) | MC, M3, M4, QNC, both DC entrances and the atrium |
| [Central campus](central.md) | Dana Porter Library, the Arts Quad, Tatham Centre, SLC, PAC and the Gathering Circle |
| [Eastern campus](east.md) | E5, Pearl Sullivan Engineering (E7 or PSE), RCH, CMH, UW Place towers and courts |
| [University Shops Plaza and Campus Court](plaza/) | Shop names, evidence for 70 destinations, covered walks and exterior references |
| [Light rail, bridges and landscape](#transit-and-water) | University of Waterloo station, rolling stock, Laurel Creek and pond edges |

The district logs distinguish mapped features and visible counts from estimates. The strongest checks use multiple photographs, building corners and roof profiles together. Still photographs usually lack camera calibration. A matched view is an approximate reconstruction of a sightline. Historical panorama poses come from the simulator's earlier observations. Some references have moved or may change over time.

## Coordinates and data

* The origin is 43.4715° N, 80.544° W. X increases east and Z south. Y is elevation relative to the 331.88 m campus reference. Coordinates use the game's local metre approximation, with 110574 m per degree latitude and 111320 × cos(latitude) m per degree longitude. This keeps the existing campus, routes and saved course together.
* [OpenStreetMap](https://www.openstreetmap.org/copyright) provides the building outlines and most circulation geometry. The Dec 2026 supplement covers 43.466–43.476° N and 80.550–80.534° W. It adds 62 outdoor way segments including 13 stair ways, and updates geometry or attributes on 541 existing ways. Attributes such as handrail, incline and surface are retained where mapped. Way counts differ from the number of distinct physical paths. Some surfaces and intersections are still generic.
* The supplement has 484 fixture records and 10 fence lines. It includes 186 lamps, 96 benches, 85 cycle-parking features, 54 marked crossings, 36 stop nodes, 21 bins, four noticeboards and two repair stands. Nearby landmarks use their own models. The engine filters duplicates, obstructions and conflicts with paths. When a bearing is absent, placement uses the nearest road or walkway. Stop signs are offset from traffic lines. The yellow and black panel style refers to [Campus Plan figure 50](https://uwaterloo.ca/campus-plan/sites/default/files/uploads/documents/2026-03-06-uw-campus-plan-final-aoda_compressed_revised.pdf#page=62). The inset maps are drawn from the simulation.
* [NRCan High Resolution Digital Elevation Model](https://open.canada.ca/data/en/dataset/957782bf-847c-4644-a757-e383c0057995), ON-Lake_Erie_2018-1m, supplies the 1 m terrain and surface grids. A local transformation into EPSG 3979, 1.7 m Gaussian smoothing and 4 m sampling produced 181,503 grade samples. The outer 28 m blend into the earlier Ontario elevation field. Excavations near newer work have reduced influence. The terrain mesh has additional subdivisions around steps and the station. The source predates several buildings.
* Roof checks compare the surface grid with nearby bare ground. Nineteen additional campus buildings received rounded estimates. In the vegetation pass 1,408 candidate crowns were inferred from surface peaks after filtering the existing tree inventory, buildings, hard surfaces, paths and construction. The rendering uses a mix of existing trees, inferred crowns and procedural vegetation. Crown centres are not exact trunk surveys.
* The [Region of Waterloo April 2026 10 cm orthophotography](https://gis.regionofwaterloo.ca/waimagery/rest/services/Imagery_2026/ImageServer) by First Base Solutions was consulted for roof equipment, paths, bridges and the station. Recent project photographs take precedence where construction has advanced. Planned future facilities in the campus plan are not assumed to exist.

## Transit and water

The [GRT station maps](https://www.grt.ca/schedules-and-maps/maps/station-maps/) and [station profile](https://www.grt.ca/en/about-grt/resources/Station-profiles/Station_Profile_Final_Dec_2020_5_University-of-Waterloo.pdf#page=4) supplement the existing GRT stop records and mapped island. The [university platform photograph](https://uwaterloo.ca/sustainable-transportation/sites/default/files/uploads/images/grt_ion-2.jpg), [Daily Bulletin view](https://uwaterloo.ca/daily-bulletin/sites/default/files/uploads/images/1107travelsurveyion.jpg) and [campus rail approach](https://cs.uwaterloo.ca/sites/default/files/uploads/images/waterloo-ion-station-near-dc.jpeg) informed the placement of the north canopy, shelters, blue-grey panel wall and station name. Compare IONW1, IONidle, IONdeck and IONaerial in [the camera list](views.json).

* The model retains the [five-module, nominally 30.2 m by 2.65 m vehicle](https://railtalk.eu/magazine/issue84xtra.pdf#page=51). Four paired doorways per side, head and tail lamps, wipers, glazing, blue trim, wheels and articulated sections were checked against photos. The gauge is modelled at 1.435 m. Mirrors, interior shading, panel details and the curved nose are approximations.
* A sightline from the bank showed the smoothed terrain dropping away below the track. Transects every 5 m across the 2018 terrain put the island near Y 4.05 and rail corridor near 3.68. Grade adjustment brings the modelled deck to 4.055 and rail tops to 3.704 at mid-platform. The model places the stopped train centre about 12.8 m north of the island midpoint to match the sheltered section. This is a visual estimate. Dwell and ride timing are accelerated. The game simulates a portion of the line.
* Three mapped pedestrian bridges have a slight arch with walk heights that follow the deck. References include [Waterloo's bridge notice](https://uwaterloo.ca/daily-bulletin/2026-04-22), [campus water features](https://uwaterloo.ca/sustainability/operations/water) and the April aerial. The channel edges, profile, posts and rail spacing are approximations. The water uses local building and tree profiles, ripples and an animated sky. Flow, depth, planting details and reflected traffic are not simulated.

## Rendering and limits

The [NOAA fractional-year approximation](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) gives a solar direction in campus coordinates. **Waterloo now** samples the current UTC instant every minute. Presets use September 8, 2026 at 09:00, 15:15 and 19:00 EDT, with a separate night preset. The night scene uses cool fill light. Cloud cover, atmosphere and vegetation are artistic. Live time does not fetch weather.

The engine uses a mix of physically based and lower-cost materials. Reflection profiles approximate nearby silhouettes. Contact shading, painted ambient occlusion, shadows, leaf cards, terrain atlases, instanced furniture and distance limits keep the scene browser-sized. Full ray tracing, a measured inventory of all trees and furniture, fully navigable interiors and survey-grade facades remain outside this build.

## Repeat the comparison

Use Node.js, an installed Chrome and the package `playwright-core` (tested with 1.66.0). From this directory, with the package available to Node, run the following. Set `PW_CHANNEL` to `msedge` for an installed Edge browser. Run each separately to avoid contention. The tests instrument a local page in memory. The published game exposes no test hooks.

~~~sh
node smoke.cjs .. check
node math-checks.cjs
node central-checks.cjs
node east-checks.cjs
node plaza-checks.cjs
node camera.cjs .. shots QuadCanopy MC DCE2 M3 M4E QNC1 E5 E7 RCHwide CMH UWP IONW1
~~~

The smoke test writes a report and two screenshots. It checks both 3D and forced WebGL fallback, map searches and aliases, all 13 priority landing points, walking, camera motion, cycling, a walking route, ION in both directions, free flight, eight gates, a saved ghost and the lighting settings. The race sweep moves through the course programmatically. The district tests also cover obstacle collisions, underpasses, flock collection and landing, walking grades and moving actors.

The camera script takes a game directory, an output directory and optional pose names. Omitting pose names renders every entry in [views.json](views.json). Scalar arrays use X, Z, clockwise bearing from north, upward pitch, horizontal field of view and optional eye height above grade (default 1.65 m). The nested form uses an absolute eye XYZ, a target XYZ and a vertical field of view. Angles are degrees. An overhead viewpoint can have a blocked location at grade. Use the same poses on the [earlier published build](https://github.com/somehowe/somehowe.github.io/tree/3f4e4d43f126f78557be8d1af7ae709a02813a47/waterloo). The absolute height of standing views follows each build's own grade.

Set environment variables `W` and `H` for viewport pixels, `Q` for graphics quality, `HOUR` for a time preset and `FRAMES` for timing. The comparison renders use 1280 × 720, high, afternoon. The timing run used automatic quality, 960 × 540, installed Chrome with integrated graphics, 5 warmup and 55 measured frames per view. It updates the train, traffic, walkers, surface and sun and reads one WebGL pixel per frame to wait for drawing. The sample order was MC, DCE2, QuadCanopy, IONdeck, E7, UWP, Crossing, M4E, CMH, SLC. Four fresh sessions ran in earlier, revised, revised, earlier order.

| Local benchmark | Earlier | Revised |
| --- | ---: | ---: |
| Median of 20 view medians | 7.35 ms | 7.20 ms |
| Median of 20 view 90th percentiles | 7.85 ms | 7.55 ms |
| Mean submitted triangles | 1,041,162 | 834,501 |
| Mean draw calls | 131 | 192 |
| Mean launch to loaded test scene, two runs | 3.86 s | 4.54 s |

Individual views differ. The quad, crossing and two residence views had slightly slower median frames. The denser scene incurs additional draw calls and startup cost. These synthetic timings exclude network transfer and cannot predict frame rates across phones and browsers.

## Source layout and licensing

* [Main engine](../campus-engine.js) keeps movement, transit, camera, fallback and existing modes. The [math](../math.js), [central](../central.js), [east](../east.js) and [station](../ion.js) modules work from shared campus coordinates. [Grounds](../grounds.js), [water](../watershed.js), [lighting](../daylight.js), [finishes](../surfaces.js) and [visibility](../visibility.js) handle the shared scene.
* The game ships a single Three.js r180 runtime. [three-entry.mjs](three-entry.mjs) lists the required exports. To rebuild with Three 0.180.0 and esbuild 0.28.2 installed, run `npx esbuild three-entry.mjs --bundle --format=iife --global-name=CampusThree --minify --legal-comments=inline --outfile=../three.r180.min.js`. Keep the Three.js MIT notice in [index.html](../index.html). For edited scripts refresh the query suffix in that page with the first 12 hexadecimal characters of the file's SHA-256 over LF text.
* © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Adapted OSM data is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Open **Credits & map data** to download the map and ION records, including original source metadata. Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada/). City street trees and regional GRT data retain their respective attributions and licence links in the game.
* Reference imagery belongs to its publishers. No third-party photographs, aerial tiles or Street View imagery were added to the game. New geometry, surface treatments and lettering were built for the simulator.

**Waterloo Explorer** © 2026 Ryan Howe. [All rights reserved](../README.md#copyright) for the original game code and assets.
