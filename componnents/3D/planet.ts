"use client"

import gsap from "gsap";
import * as THREE from "three";
import earthVertex from "../3D/shaders/earth/vertex.glsl";
import earthFragment from "../3D/shaders/earth/fragment.glsl";
import atmosphereVertex from "../3D/shaders/atmosphere/vertex.glsl";
import atmosphereFragment from "../3D/shaders/atmosphere/fragment.glsl";
import ScrollTrigger from "gsap/dist/ScrollTrigger";

export function initPlanet3D() : {scene : THREE.Scene } {

    const size = {
    width : window.innerWidth,
    height : window.innerHeight,
    pixelRatio : window.devicePixelRatio
    }

    const canvas = document.querySelector("canvas.planet-3d") as HTMLCanvasElement;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
        15, size.width / size.height, 0.1, 10000
    )
    camera.position.x = 0;
    camera.position.y = 2.15;
    camera.position.z = 4.5;
    scene.add(camera);

    const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
    renderer.setSize(size.width, size.height);
    renderer.setPixelRatio(size.pixelRatio);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Texture loader
    const textureLoader = new THREE.TextureLoader();
    const dayTexture = textureLoader.load("./earth/day.jpg");
    dayTexture.colorSpace = THREE.SRGBColorSpace;
    const nightTexture = textureLoader.load("./earth/night.jpg");
    nightTexture.colorSpace = THREE.SRGBColorSpace;
    const specularClouds = textureLoader.load("./earth/specularClouds.jpg")

    const baseAnisotropy = renderer.capabilities.getMaxAnisotropy();

    dayTexture.anisotropy = baseAnisotropy;
    nightTexture.anisotropy = baseAnisotropy;
    specularClouds.anisotropy = baseAnisotropy;

    const atmosphereDayColor = "#4a96e8";
    const atmosphereNightColor = "#1950E5";
    const sunDirection = new THREE.Vector3(-1, 0, 0);

    // Earth Geometry
    const earthGeometry = new THREE.SphereGeometry(2, 64, 64);
    const earthMaterial = new THREE.ShaderMaterial({
        vertexShader: earthVertex,
        fragmentShader: earthFragment,
        uniforms: {
            uDayTexture: new THREE.Uniform(dayTexture),
            uNightTexture: new THREE.Uniform(nightTexture),
            uSpecularCloudsTexture : new THREE.Uniform(specularClouds),
            uSunDirection: new THREE.Uniform(sunDirection),
            uAtmosphereDayColor: new THREE.Uniform(
                new THREE.Color(atmosphereDayColor)
            ),
            uAtmosphereNightcolor: new THREE.Uniform(
                new THREE.Color(atmosphereNightColor)
            )

        },
        transparent: true
    });

    const atmosphereGeometry = new THREE.SphereGeometry(2, 64, 64);
    const atmosphereMaterial = new THREE.ShaderMaterial({
        transparent: true, 
        side: THREE.BackSide,
        vertexShader: atmosphereVertex,
        fragmentShader: atmosphereFragment,
        uniforms: {
            uOpacity: { value : 1 },
            uSunDirection: new THREE.Uniform(sunDirection),
            uAtmosphereDayColor: new THREE.Uniform(
                new THREE.Color(atmosphereDayColor)
            ),
            uAtmosphereNightcolor: new THREE.Uniform(
                new THREE.Color(atmosphereNightColor)
            )

        },
        depthWrite: false,
    });

    const earth = new THREE.Mesh(earthGeometry, earthMaterial);
    const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    atmosphere.scale.set(1.13, 1.13, 1.13);

    const earthGroup = new THREE.Group().add(earth, atmosphere);
    
    const sunSpherical = new THREE.Spherical(1, Math.PI * 0.48, -1.8);
    sunDirection.setFromSpherical(sunSpherical);
    earthMaterial.uniforms.uSunDirection.value.copy(sunDirection);
    scene.add(earthGroup);
    

    gsap.registerPlugin(ScrollTrigger);
    gsap.timeline({
        scrollTrigger: {
            trigger: ".hero-main",
            start: () => "top top",
            scrub: 3,
            anticipatePin: 1, 
            pin: true,
        }
    })
    .to(
      ".hero-main .content",
      {
        filter: `blur(40px)`,
        autoAlpha: 0,
        scale: 0.5,
        duration: 2,
        ease: "power1.inOut",
      },
      "setting",
    )
    .to(
      camera.position,
      {
        y: 0.1,
        z: window.innerWidth > 768 ? 19 : 30,
        x: window.innerWidth > 768 ? 0 : 0.1,
        duration: 2,
        ease: "power1.inOut",
      },
      "setting",
    );

    gsap.ticker.add((time) => {
        earth.rotation.y = time * .2;
        renderer.render(scene, camera);
    })

    gsap.ticker.lagSmoothing(0);

    window.addEventListener("resize", () => {
        size.width = window.innerWidth;
        size.height = window.innerHeight;
        size.pixelRatio = window.devicePixelRatio;

        camera.aspect = size.width/size.height;
        camera.updateProjectionMatrix();

        renderer.setSize(size.width, size.height);
        renderer.setPixelRatio(size.pixelRatio);
    })

    // Future event for changing sun direction
    window.addEventListener("mousemove", (event) => {
        // const x = event.clientX%3;
        // const y = event.clientY%3; 
        
        // sunDirection.x = x;
        // sunDirection.y = y;
    })

    return {scene};
}