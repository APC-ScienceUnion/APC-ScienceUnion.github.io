---
layout: post
title: 'From Sunrise to the Scalding Heat of Noon: An engineering estimate of solid angle and the solar radiation Earth receives'
date: 2026-11-29 12:00:00
author: '锅炉-251'
copyright_author: '锅炉-251'
lang: en
translation_key: '从日初出到日中如探汤'
permalink: en/2026/11/29/solid-angle-and-solar-radiation/
aside: true
comments: false
tags: []
categories: []
katex: true
cover: '/images/从日初出到日中如探汤/cover.png'
---

{% note blue 'fas fa-sun' %}
In the ancient story *Two Children Debate the Sun*, two children disagree about when the Sun is closer to us. One judges the distance by how large the Sun looks, the other by how hot or cold it feels. Which has the stronger case?

Starting with a concept from physics called the solid angle, we revisit this age-old debate and calculate how much solar energy Earth receives.
{% endnote %}

> Author: 锅炉-251
> Reviewed by: 星海中的蓝玫瑰

## Two children debate the Sun

In the “Questions of Tang” chapter of the *Liezi*, two children argue about when the Sun is closer. One says, “At sunrise it is as large as a carriage canopy, but at midday it is like a dish,” and concludes that the Sun is nearer in the morning and farther away at noon. The other says, “At sunrise it is cool and fresh, but at midday it feels like dipping a hand into hot water,” and concludes the opposite. One judges by the size the eye sees, the other by the heat the body feels. Why do they reach opposite conclusions?

To answer them, we need separate measures of how large the Sun looks and how much radiation we receive. **Solid angle** describes the former; **irradiance** is the usual measure of the latter. We will start with the familiar **plane angle**, see how solid angle connects the two quantities, and then estimate how much solar radiation Earth receives. The calculation will also show that the Sun’s actual angular size hardly changes over the course of a day. The difference in irradiance due to distance is too small to explain the noticeable change from a cool morning to a hot noon.

## Start with a plane angle

To understand solid angle, return to the plane angle. Draw a circle of radius $r$ centered on the observer. Two lines of sight cut off an arc of length $s$. Hold the lines fixed and double the radius: the arc length doubles too, so their ratio stays the same. We can therefore use this ratio to define the plane angle $\beta$. This is **radian measure**:

$$
\beta =\frac{s}{r}\tag{1}
$$

The arc length for a full turn is $s=2\pi r$. Substituting this into equation (1) gives $\beta =2\pi$; half a turn is $\pi$, and a quarter turn is $\pi /2$. The unit is the radian, written $\mathrm{rad}$. To measure an angle, we take the length of arc it cuts off and divide out the scale of the circle.

In three dimensions, a bundle of sight lines cuts out a patch on a sphere rather than an arc on a circle. When the radius doubles, the same sight lines cut out four times the area. The ratio that removes the dependence on the sphere’s size must therefore be **the area of the patch divided by the square of the radius**.

## From plane angle to solid angle

Draw a sphere of radius $r$ centered on the observer $O$. Fix a region of directions and call the area it cuts out on the sphere $A_{s}$. Its solid angle is defined as $\Delta \Omega =A_{s}/r^{2}$. For a region that is not small, we can write $\Omega =A_{s}/r^{2}$; the definition itself requires no small-angle approximation. To see how it relates to the two angles that specify a direction, look at Figure 1. The **polar angle** $\theta$ is measured from the vertical axis, and the **azimuthal angle** $\varphi$ around that axis. Take a patch with small angular widths $\Delta \theta$ and $\Delta \varphi$. From north to south, the path follows a great circle and has an arc length of about $r\Delta \theta$. From east to west, the path follows a circle of latitude of radius $r\sin \theta$, with an arc length of about $r\sin \theta \Delta \varphi$. The patch is approximately rectangular, so:

$$
A_{s}\approx (r\Delta \theta )(r\sin \theta \Delta \varphi )=r^{2}\sin \theta \Delta \theta \Delta \varphi\tag{2}
$$

Dividing equation (2) by $r^{2}$ and using the definition above gives $\Delta \Omega \approx \sin \theta \Delta \theta \Delta \varphi$. This is an approximation for small but finite widths. As both widths tend to zero, the area and solid angle shrink together, and their differentials satisfy:

$$
d\Omega =\frac{dA_{s}}{r^{2}}=\sin \theta d\theta d\varphi\tag{3}
$$

![Observer O at the center of a sphere of radius r. A small spherical patch spans two angular widths; its sides follow a meridian and a circle of latitude.](/images/从日初出到日中如探汤/solid-angle-element.svg)

<span style="display:block;text-align:center;font-size:0.9em">Figure 1. Geometry of an element of solid angle. The patch on the sphere has a small but finite area. Letting both angular widths tend to zero gives the differential relation in equation (3).</span>

The **small-target approximation** puts this definition in terms of area to practical use. Let a target have area $A_{t}$ and let $\gamma$ be the angle between its normal and the line of sight. First project it onto a plane perpendicular to the line of sight: lengths in the direction of tilt shrink by a factor of $\cos \gamma$, while lengths in the other direction stay the same. The projected area is therefore $A_{t}\cos \gamma$. When the target subtends a small angle, a sphere of radius $r$ is nearly flat in the target’s vicinity. The projected area is then approximately the area cut out by the sight lines on the sphere. Substitution into the definition gives:

$$
\Omega \approx \frac{A_{t}\cos \gamma}{r^{2}}\tag{4}
$$

For a target facing the observer, $\gamma =0$, so $\cos \gamma =1$, and equation (4) reduces to $\Omega \approx A_{t}/r^{2}$. Double the distance to the same target and its solid angle falls to about a quarter of its former value. This is the same geometry we saw when the area on the sphere grew with the square of its radius.

Why insist on a *small* target? We have treated the distances to all points on it as a single distance $r$ and all angles between the normal and the lines of sight as a single angle $\gamma$. We have also treated a patch of a sphere as flat. The smaller the target compared with its distance, the better these approximations work. For a large target or one close to the observer, divide it into patches, calculate their solid angles, and add them up.

The unit of solid angle is the **steradian**, written $\mathrm{sr}$. On a sphere of radius $1m$, a patch of area $1\mathrm{m}^{2}$ corresponds to $1\mathrm{sr}$. The entire sphere has area $4\pi r^{2}$. Dividing by $r^{2}$ gives $4\pi \mathrm{sr}$ for the solid angle of all space and $2\pi \mathrm{sr}$ for a visible hemisphere.

Think of the apparent solar disk as a cone of directions with angular radius $\alpha$. On a unit sphere, a thin ring at polar angle $\theta$ has circumference $2\pi \sin \theta$, width $d\theta$, and area $2\pi \sin \theta d\theta$. Adding the rings from the center to the rim gives the Sun’s solid angle. The integral here simply means adding infinitely many, infinitely thin rings. Alternatively, add them by the height of the spherical cap: projecting the width of a ring on the unit sphere onto the vertical direction gives a height increment $dh=\sin \theta d\theta$. Each ring then has area $2\pi dh$, and the total height is $1-\cos \alpha$. Thus:

$$
\Omega_{s}=\int_{0}^{\alpha} 2\pi \sin \theta d\theta =2\pi (1-\cos \alpha )\tag{5}
$$

The Sun’s **angular diameter** is about $0.53^{\circ}$, so its angular radius is about $0.266^{\circ}$. Multiply by $\pi /180$ to convert to radians: $\alpha \approx 4.64\times 10^{-3}\mathrm{rad}$. Substitution into equation (5) gives $\Omega_{s}\approx 6.8\times 10^{-5}\mathrm{sr}$. This tiny number tells us that the Sun occupies only a small patch of the $2\pi \mathrm{sr}$ of directions in the visible sky.

We can also use equation (5) to check the small-target approximation. Consider a disk of radius $R_{t}$ at distance $r$, facing the observer. By the Pythagorean theorem, the distance from the observer to the rim is $l=\sqrt{r^{2}+R_{t}^{2}}$, so $\cos \alpha =r/l$. Substituting into equation (5) gives $\Omega =2\pi (1-r/l)$. The difference of squares $l^{2}-r^{2}=R_{t}^{2}$ lets us rewrite $l-r$ as $R_{t}^{2}/(l+r)$, giving $\Omega =2\pi R_{t}^{2}/[l(l+r)]$. When $R_{t}\ll r$, we have $l\approx r$ and the denominator is approximately $2r^{2}$. We obtain $\Omega \approx \pi R_{t}^{2}/r^{2}=A_{t}/r^{2}$.

![Rays from the observer graze the solar disk on the left. On the right, parallel sunlight is intercepted over Earth’s projected disk, not its entire spherical surface.](/images/从日初出到日中如探汤/sun-earth-geometry.svg)

<span style="display:block;text-align:center;font-size:0.9em">Figure 2. Left: the Sun’s angular radius $\alpha$ and solid angle $\Omega_{s}$. Right: the geometry of Earth intercepting sunlight over a disk and averaging it over its entire spherical surface.</span>

## If the Sun looks no bigger, why is noon hotter?

Solid angle gives us a starting point for the question “Is the Sun bigger at sunrise?” Set atmospheric refraction aside for now. At a given location, the change in distance due to Earth’s rotation between morning and noon is tiny compared with the Earth–Sun distance of about $1.50\times 10^{8}\mathrm{km}$. The **Sun’s actual angular diameter and solid angle barely change**. Solid angle gives us a common scale for apparent size; the magnitudes of the distances tell us how little it changes over a day. How much sunlight reaches a horizontal surface also depends on the direction of incidence. Let a beam have cross-sectional area $A_{\perp}$ perpendicular to its rays and illuminate an area $A_{h}$ on horizontal ground. The angle between the rays and the surface normal is the **solar zenith angle** $\theta_{z}$. By projection, $A_{\perp}=A_{h}\cos \theta_{z}$: the more oblique the light, the larger the footprint of the same beam and the less power each square meter of horizontal ground receives.

Let $d_{0}$ be the mean Earth–Sun distance, $S_{0}$ the corresponding normal irradiance outside the atmosphere, and $d$ the actual distance. We will derive the **inverse-square relationship** below; it gives a distance correction factor of $(d_{0}/d)^{2}$. Let $\tau_{b}$ be the atmospheric transmittance for the direct beam and $E_{d,h}$ the **diffuse irradiance** that reaches a horizontal surface after scattering in the sky. Multiply the direct-beam term by the distance factor, the transmittance, and the horizontal projection factor. Then add diffuse light from all directions in the sky to obtain the total incident irradiance on a horizontal surface in daylight: [3]

$$
E_{h}\approx S_{0}\left(\frac{d_{0}}{d}\right)^{2}\tau_{b}\cos \theta_{z}+E_{d,h}\tag{6}
$$

Transmittance also changes with the Sun’s altitude. If light loses the same fraction over each short segment of its path, the surviving fraction after many segments is the product of those fractions. Taking sufficiently small segments gives the approximate exponential attenuation law $\tau_{b}\approx \exp (-km)$. Here $k$ is an effective extinction parameter for a given state of the atmosphere, and $m$ is the air mass relative to a vertical path. In the plane-parallel atmosphere approximation, the ratio of the slant path to the vertical path is $m\approx 1/\cos \theta_{z}$. The lower the Sun, the longer the path and, generally, the stronger the attenuation of direct sunlight. This air-mass approximation breaks down near the horizon, where Earth’s curvature, refraction, and atmospheric layers must be taken into account. Broadband transmittance also depends on clouds, aerosols, and water vapor; neither $k$ nor $\tau_{b}$ should be treated as constant throughout the day. [3]

The diffuse term in equation (6) already includes the contributions from all directions in the sky to a horizontal surface. It must not be multiplied by $\cos \theta_{z}$ again. When direct sunlight is weak in the early morning, diffuse light often accounts for a larger share; under overcast skies it may dominate. To find the solar power absorbed per unit surface area, we must also multiply by the surface’s solar absorptance $\alpha_{\mathrm{abs}}$, giving $q_{\mathrm{abs}}=\alpha_{\mathrm{abs}}E_{h}$. Here absorptance is an effective value weighted by the actual spectrum and directions of the incoming light. **Incident irradiance, absorbed power, and air temperature are three different quantities.**

Projection onto a horizontal surface is one important reason mornings are cool and noons hot, but what a person feels also depends on which way the illuminated surface faces. An upright part of the body can actually face the low morning Sun more directly, so the cosine factor for a horizontal surface cannot simply be applied to it. The ground and air have cooled overnight and are already cooler in the early morning. Once they start receiving energy in daylight, warming takes time. Because of this **thermal inertia**, the air temperature in clear, settled weather often peaks after local solar noon, typically around two or three in the afternoon. Wind, clouds, and surface properties can shift that time.

As for the Sun *looking* larger at sunrise, one common explanation is that buildings, hills, and trees offer points of comparison. The precise mechanism of this perceptual effect, akin to the “Moon illusion,” is still debated. [4] Near the horizon, atmospheric refraction usually lifts the lower rim of the Sun more than the upper rim, flattening its outline vertically. Under common atmospheric conditions its vertical angular diameter can be compressed by more than ten percent, on the order of one sixth, but the fraction is not universal. Nor is this evidence that the Sun as a whole has grown larger. [5]

## How engineers use solid angle to estimate solar radiation

For an engineering estimate, we can model the Sun as a **uniform blackbody** at temperature $T_{s}\approx 5772K$. [1] This is its **effective temperature**: choose the temperature at which a blackbody of the same radius would emit the same total power as the real Sun. It is not a single temperature measured everywhere on the Sun. The real Sun shows limb darkening—its visible disk is dimmer at the edge—and its spectrum is not that of a perfect blackbody. The model is useful for a first estimate of total energy. The total power a blackbody emits per unit area into the outward hemisphere is its radiant exitance $M$. The **Stefan–Boltzmann law** gives $M=\sigma T^{4}$, where $\sigma \approx 5.67\times 10^{-8}\mathrm{W}/(\mathrm{m}^{2}\mathrm{K}^{4})$. This physical law comes from experiment and the theory of thermal radiation; it is the starting point for the geometry that follows.

**Radiance** $L$ retains information about direction. Consider a small emitting patch of area $A$ over which the radiation is nearly uniform. It emits power $\Delta \Phi$ into a narrow bundle of directions at angle $\psi$ to the normal, subtending solid angle $\Delta \Omega$. The projected area in that direction is $A\cos \psi$, so the average radiance over this finite range of directions is approximately $\overline{L}_{\Delta \Omega}\approx \frac{\Delta \Phi}{A\cos \psi \Delta \Omega}$. Shrinking the region around that direction gives the directional radiance $L=\lim_{\Delta \Omega \to 0}\frac{\Delta \Phi}{A\cos \psi \Delta \Omega}$, in $\mathrm{W}/(\mathrm{m}^{2}\mathrm{sr})$. Both power and solid angle approach zero: it is the limit of their ratio that we take, not a denominator set equal to zero. To describe variations across the emitting surface, we let the area tend to zero as well.

Rewrite the limiting relationship as $d\Phi =LA\cos \psi d\Omega$, add the small contributions to power from every direction in the hemisphere, and divide by $A$. For an ideal blackbody, $L$ is independent of direction and can be taken outside the sum or integral. Here $\psi$ denotes the angle to the emitting surface normal, to distinguish it from the spherical polar angle $\theta$ and the solar zenith angle $\theta_{z}$. Substituting $d\Omega =\sin \psi d\psi d\varphi$ gives:

$$
M=L\int_{0}^{2\pi} \int_{0}^{\pi /2} \cos \psi \sin \psi d\psi d\varphi =\pi L\tag{7}
$$

Why $\pi$? Project each patch of the unit hemisphere onto the equatorial plane. Its area shrinks from $d\Omega$ to $\cos \psi d\Omega$. The whole upper hemisphere projects onto a disk of radius one, so the weighted areas sum to the area of that disk, $\pi$. No integration technique is needed to see why. Thus $M=\pi L$, and the blackbody law gives $L=M/\pi =\sigma T^{4}/\pi$. We cannot discard the directional weighting and simply substitute the hemisphere’s solid angle $2\pi$.

Now consider a receiving surface element near Earth facing the center of the Sun. Let $\eta$ be the angle between its normal and an incoming direction from the solar disk. The small contribution to irradiance from those directions is $dE=L\cos \eta d\Omega$. We obtain total irradiance only after summing over the apparent solar disk. Radiance is conserved in propagation through a vacuum, so if the Sun is approximated as a uniform blackbody, we may use $L=\sigma T_{s}^{4}/\pi$ at the receiver as well. And because the Sun’s angular radius is small, $\eta$ is no greater than about $0.266^{\circ}$ for any of those directions. Thus $\cos \eta \approx 1$, giving:

$$
E_{\perp}(d)=\int_{\Omega_{s}(d)} L\cos \eta d\Omega \approx L\Omega_{s}(d)\tag{8}
$$

Here $E_{\perp}(d)$ is the normal irradiance outside the atmosphere at distance $d$; its reference value is $S_{0}=E_{\perp}(d_{0})$. Next, express the Sun’s solid angle in terms of radius and distance. The right triangle formed by a line tangent to the Sun’s limb gives $\sin \alpha =R_{s}/d$. To see the small-angle approximation, use the identity $1-\cos \alpha =\sin^{2}\alpha /(1+\cos \alpha )$. Since $\alpha$ is small and $\cos \alpha \approx 1$, the denominator is about two. Substituting into equation (5) gives:

$$
\Omega_{s}(d)=\frac{2\pi \sin^{2}\alpha}{1+\cos \alpha}\approx \pi \left(\frac{R_{s}}{d}\right)^{2}\tag{9}
$$

Substitute the blackbody radiance and equation (9) into equation (8). The two factors of $\pi$ cancel, giving the inverse-square relationship:

$$
E_{\perp}(d)\approx \frac{\sigma T_{s}^{4}}{\pi}\pi \left(\frac{R_{s}}{d}\right)^{2}=\sigma T_{s}^{4}\left(\frac{R_{s}}{d}\right)^{2}\tag{10}
$$

Taking $R_{s}\approx 6.96\times 10^{8}m$ and $d_{0}\approx 1.496\times 10^{11}m$ gives a squared radius-to-distance ratio of about $2.16\times 10^{-5}$. The blackbody law gives $\sigma T_{s}^{4}\approx 6.29\times 10^{7}\mathrm{W}/\mathrm{m}^{2}$. Multiplying gives the reference value at the mean Earth–Sun distance:

$$
S_{0}=E_{\perp}(d_{0})\approx 1.36\times 10^{3}\mathrm{W}/\mathrm{m}^{2}\tag{11}
$$

This is close to the reference total solar irradiance of about $1361\mathrm{W}/\mathrm{m}^{2}$. [1] Since the effective temperature is itself determined from the Sun’s total power and radius, the agreement mainly shows that the geometry is consistent; it is not an independent prediction of the Sun’s power. Actual solar radiation also varies with the solar activity cycle, among other factors. Engineers usually start from measured irradiance and correct for distance, atmosphere, orientation, and the surface’s optical properties.

## Can the change in distance explain a cool morning and a hot noon?

We can now test “nearer means hotter” directly. Treat the distance from Earth’s center to the Sun as constant over a short interval and estimate only the effect of Earth’s rotation. Consider a location where the Sun is nearly overhead at solar noon. Between the Sun being near the horizon and its reaching noon, the site approaches the Sun by at most about one Earth radius, $R_{e}\approx 6400\mathrm{km}$, or roughly $4.3\times 10^{-5}$ of the Earth–Sun distance. Suppose the site is closer at noon by $\delta d$, and put $x=\delta d/d$. The inverse-square relationship gives an irradiance ratio of $1/(1-x)^{2}$. Putting the terms over a common denominator shows how much larger than one this ratio is:

$$
\frac{E_{\perp}(d-\delta d)}{E_{\perp}(d)}-1=\frac{2x-x^{2}}{(1-x)^{2}}\approx 2x\lesssim 9\times 10^{-5}\tag{12}
$$

The approximation works because $x$ is small, $x^{2}$ is smaller still than $x$, and the denominator is close to one. The change in morning-to-noon distance due to rotation therefore changes irradiance by less than about $0.01\%$. **Earth’s rotation can indeed bring us a little closer at noon, but nowhere near enough to explain the difference we feel in temperature.** Even allowing for the short-term change in orbital distance, the effect over a day is still only of the order of a few parts in ten thousand. The physical principle that radiation gets stronger as we move closer is sound; the mistake is treating it as the main cause here.

A more noticeable change in distance occurs over a year. Earth’s elliptical orbit makes the Earth–Sun distance vary by about $\pm 1.7\%$ relative to its mean. The corresponding inverse-square variation in irradiance is about $\pm 3.4\%$; the percentages here are relative to the reference values at the mean distance. Earth usually passes perihelion in early January, during the Northern Hemisphere winter. This is another reason the seasons cannot primarily be explained by distance: changes in solar altitude and daylight duration due to Earth’s axial tilt matter more. It is also why the two hemispheres have opposite seasons. [6]

## From one square meter to the whole Earth

The right panel of Figure 2 raises another common question. If $1361\mathrm{W}/\mathrm{m}^{2}$ is the power per square meter received by a surface perpendicular to sunlight, does every square meter of Earth receive that much on average? Treat the sunlight as parallel rays. The effective area Earth presents to them is a disk of radius $R_{e}$, with area $\pi R_{e}^{2}$, not the entire spherical surface. Multiplying the normal irradiance by this cross section gives the total solar power intercepted by the Earth–atmosphere system:

$$
P_{s}=S_{0}\pi R_{e}^{2}\approx 1.74\times 10^{17}W\tag{13}
$$

Substituting $S_{0}\approx 1361\mathrm{W}/\mathrm{m}^{2}$ and $R_{e}\approx 6.371\times 10^{6}m$ into equation (13) gives the value above. Averaging this power over Earth’s entire surface area $4\pi R_{e}^{2}$, including both day and night, gives:

$$
\overline{E}_{\mathrm{in}}=\frac{P_{s}}{4\pi R_{e}^{2}}=\frac{S_{0}}{4}\approx 340\mathrm{W}/\mathrm{m}^{2}\tag{14}
$$

The factor of one quarter is the ratio of the intercepting disk’s area to the sphere’s area. It does not mean that every place receives the same amount of sunlight at every moment. If the distance changes, replace $S_{0}$ in these whole-Earth estimates by $E_{\perp}(d)$. Let $a_{p}$ denote the **planetary albedo** of the Earth–atmosphere system: the fraction of incident solar power that clouds, the atmosphere, and the surface together reflect back into space. With $a_{p}$ reflected, the fraction left to be absorbed is $1-a_{p}$, so:

$$
\overline{q}_{\mathrm{abs}}=(1-a_{p})\frac{S_{0}}{4}\approx 238\mathrm{W}/\mathrm{m}^{2}(a_{p}\approx 0.30)\tag{15}
$$

The value comes from $0.70\times 1361/4$ and is usually rounded to about $240\mathrm{W}/\mathrm{m}^{2}$. [2] This is the global mean solar radiation absorbed by the Earth–atmosphere system, **not the amount absorbed by the surface alone**. Planetary albedo $a_{p}$ is also distinct from the absorptance $\alpha_{\mathrm{abs}}$ of a particular material. To work out surface temperature, we would also have to account for longwave radiation, convection, evaporation, and heat storage.

## Returning to the children’s debate

Both children observed the world carefully, but they used perception, incoming radiation, and the sensation of heat as if each were a ruler for distance. Solid angle makes “how big it looks” a range of directions we can calculate. The inverse-square relationship lets us test whether a change in distance is large enough to matter. The angle of incidence, direct and diffuse light in the atmosphere, absorption at the surface, and thermal inertia are the steps that connect sunlight to cool mornings and hot noons. Starting with “At sunrise it is cool and fresh, but at midday it feels like dipping a hand into hot water,” we can explain why distance is not the main cause of temperature differences within a day and estimate how much solar energy the whole Earth receives. An ancient debate about the Sun can be a starting point for understanding radiative heat transfer.

## References

[1] International Astronomical Union. Resolution B3: Recommended nominal conversion constants for selected solar and planetary properties. 2015. Nominal values for the Sun’s effective temperature, radius, and irradiance. [\[Resolution text\]](https://arxiv.org/abs/1510.07674)

[2] NASA Earth Observatory. Climate and Earth’s Energy Budget. Earth’s intercepting area, global mean solar radiation, and the fractions reflected and absorbed. [\[Article\]](https://science.nasa.gov/earth/earth-observatory/climate-and-earths-energy-budget/)

[3] Sandia National Laboratories, PV Performance Modeling Collaborative. Air Mass; Global Horizontal Irradiance. Air mass and the direct and diffuse components of global horizontal irradiance. [\[Air mass\]](https://pvpmc.sandia.gov/modeling-guide/1-weather-design-inputs/irradiance-insolation/air-mass/) [\[Global horizontal irradiance\]](https://pvpmc.sandia.gov/modeling-guide/1-weather-design-inputs/irradiance-and-insolation-2/global-horizontal-irradiance/)

[4] Dyches P. The Moon Illusion: Why Does the Moon Look So Big Sometimes? NASA Science, 2023-01-24. The apparent size of celestial objects near the horizon and the uncertainty in explanations of the illusion. [\[Article\]](https://science.nasa.gov/solar-system/moon/the-moon-illusion-why-does-the-moon-look-so-big-sometimes/)

[5] NOAA Global Monitoring Laboratory. Solar Calculation Details. Approximating atmospheric refraction near the horizon and the limits imposed by atmospheric conditions. [\[Calculation details\]](https://gml.noaa.gov/grad/solcalc/calcdetails.html)

[6] NASA NSSDC. Earth Fact Sheet; NASA Space Place. What Causes the Seasons? Orbital parameters, perihelion, and the connection between axial tilt and the seasons. [\[Orbital parameters\]](https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html) [\[Causes of the seasons\]](https://spaceplace.nasa.gov/seasons/en/)
