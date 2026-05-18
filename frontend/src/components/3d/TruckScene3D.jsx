import React, { useRef, useEffect, useState } from "react";

export default function TruckScene3D({ className = "" }) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const sceneRef = useRef({});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let THREE;
    let initialized = false;

    const initScene = (T) => {
      THREE = T;
      const w = canvas.clientWidth || 800;
      const h = canvas.clientHeight || 500;

      // Renderer
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;

      // Scene
      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x0a0e1a, 0.02);

      // Camera
      const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 200);
      camera.position.set(8, 5, 12);
      camera.lookAt(0, 0, 0);

      // Lighting
      const ambientLight = new THREE.AmbientLight(0x1a2235, 3);
      scene.add(ambientLight);

      const sunLight = new THREE.DirectionalLight(0xffffff, 2);
      sunLight.position.set(10, 15, 10);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 2048;
      sunLight.shadow.mapSize.height = 2048;
      scene.add(sunLight);

      const orangeLight = new THREE.PointLight(0xf97316, 3, 20);
      orangeLight.position.set(-5, 3, 5);
      scene.add(orangeLight);

      const blueLight = new THREE.PointLight(0x2d5bff, 2, 15);
      blueLight.position.set(5, 2, -5);
      scene.add(blueLight);

      // ---- ROAD ----
      const roadGeo = new THREE.PlaneGeometry(60, 8);
      const roadMat = new THREE.MeshStandardMaterial({
        color: 0x111827, roughness: 0.9, metalness: 0.1,
      });
      const road = new THREE.Mesh(roadGeo, roadMat);
      road.rotation.x = -Math.PI / 2;
      road.position.y = -1.5;
      road.receiveShadow = true;
      scene.add(road);

      // Road markings
      for (let i = -5; i <= 5; i++) {
        const markGeo = new THREE.PlaneGeometry(1.5, 0.15);
        const markMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xfbbf24, emissiveIntensity: 0.3 });
        const mark = new THREE.Mesh(markGeo, markMat);
        mark.rotation.x = -Math.PI / 2;
        mark.position.set(i * 3.5, -1.49, 0);
        scene.add(mark);
      }

      // ---- TRUCK GROUP ----
      const truckGroup = new THREE.Group();

      // Chassis
      const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.8 });
      const chassisGeo = new THREE.BoxGeometry(6, 0.4, 2.2);
      const chassis = new THREE.Mesh(chassisGeo, chassisMat);
      chassis.position.set(0, -0.8, 0);
      chassis.castShadow = true;
      truckGroup.add(chassis);

      // Cargo box (trailer)
      const cargoMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, metalness: 0.6 });
      const cargoGeo = new THREE.BoxGeometry(3.5, 2, 2);
      const cargo = new THREE.Mesh(cargoGeo, cargoMat);
      cargo.position.set(1.5, 0.4, 0);
      cargo.castShadow = true;
      truckGroup.add(cargo);

      // Cargo side stripe
      const stripeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
      const stripeGeo = new THREE.BoxGeometry(3.6, 0.3, 2.02);
      const stripe = new THREE.Mesh(stripeGeo, stripeMat);
      stripe.position.set(1.5, 0.3, 0);
      truckGroup.add(stripe);

      // TC Logo on cargo (emissive)
      const logoMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.8 });
      const logoGeo = new THREE.PlaneGeometry(0.8, 0.4);
      const logo = new THREE.Mesh(logoGeo, logoMat);
      logo.position.set(1.5, 0.55, 1.02);
      truckGroup.add(logo);

      // Cab
      const cabMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.3, metalness: 0.7 });
      const cabGeo = new THREE.BoxGeometry(1.8, 1.8, 2);
      const cab = new THREE.Mesh(cabGeo, cabMat);
      cab.position.set(-1.6, 0.3, 0);
      cab.castShadow = true;
      truckGroup.add(cab);

      // Cab roof curve (approximate with box)
      const roofGeo = new THREE.BoxGeometry(1.6, 0.4, 1.8);
      const roofMesh = new THREE.Mesh(roofGeo, cabMat);
      roofMesh.position.set(-1.6, 1.3, 0);
      roofMesh.scale.set(1, 1, 1);
      truckGroup.add(roofMesh);

      // Windshield
      const windGeo = new THREE.PlaneGeometry(1.4, 1);
      const windMat = new THREE.MeshStandardMaterial({
        color: 0x2d5bff, transparent: true, opacity: 0.6,
        roughness: 0.1, metalness: 0.2, emissive: 0x1a3fff, emissiveIntensity: 0.1,
      });
      const windshield = new THREE.Mesh(windGeo, windMat);
      windshield.position.set(-0.72, 0.35, 0);
      windshield.rotation.y = Math.PI / 2;
      truckGroup.add(windshield);

      // Headlights
      const headlightMat = new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xfff8dc, emissiveIntensity: 2 });
      [-0.6, 0.6].forEach((z) => {
        const hlGeo = new THREE.CircleGeometry(0.18, 16);
        const hl = new THREE.Mesh(hlGeo, headlightMat);
        hl.position.set(-2.51, 0.1, z);
        hl.rotation.y = -Math.PI / 2;
        truckGroup.add(hl);

        const spotLight = new THREE.SpotLight(0xfff8dc, 2, 15, Math.PI / 8);
        spotLight.position.set(-2.5, 0.1, z);
        spotLight.target.position.set(-10, -1, z);
        scene.add(spotLight);
        scene.add(spotLight.target);
      });

      // Wheels (8 total)
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
      const rimMat = new THREE.MeshStandardMaterial({ color: 0xc0c0c0, roughness: 0.3, metalness: 0.9 });
      const wheels = [];

      const wheelPositions = [
        { x: -2.2, z: -1.2 }, { x: -2.2, z: 1.2 },
        { x: 0.8, z: -1.2 }, { x: 0.8, z: 1.2 },
        { x: 2.2, z: -1.2 }, { x: 2.2, z: 1.2 },
        { x: 3.3, z: -1.2 }, { x: 3.3, z: 1.2 },
      ];

      wheelPositions.forEach(({ x, z }) => {
        const wGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.35, 24);
        const wheel = new THREE.Mesh(wGeo, wheelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, -1.3, z);
        wheel.castShadow = true;
        truckGroup.add(wheel);
        wheels.push(wheel);

        const rGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.37, 8);
        const rim = new THREE.Mesh(rGeo, rimMat);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(x, -1.3, z);
        truckGroup.add(rim);
      });

      // Exhaust pipe
      const exhaustGeo = new THREE.CylinderGeometry(0.07, 0.07, 1.5, 8);
      const exhaustMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.6, metalness: 0.8 });
      const exhaust = new THREE.Mesh(exhaustGeo, exhaustMat);
      exhaust.position.set(-1.2, 1.2, -1.05);
      truckGroup.add(exhaust);

      truckGroup.position.set(0, 0, 0);
      scene.add(truckGroup);

      // ---- PARTICLE SYSTEM (road dust/stars) ----
      const particleCount = 200;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 40;
        positions[i * 3 + 1] = Math.random() * 8 - 2;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const particleMat = new THREE.PointsMaterial({ color: 0xf97316, size: 0.08, transparent: true, opacity: 0.6 });
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

      // ---- CITY BUILDINGS (background) ----
      const buildingColors = [0x1e293b, 0x111827, 0x0f172a, 0x1a2235];
      for (let i = 0; i < 12; i++) {
        const h = Math.random() * 8 + 4;
        const w = Math.random() * 1.5 + 1;
        const bGeo = new THREE.BoxGeometry(w, h, w);
        const bMat = new THREE.MeshStandardMaterial({
          color: buildingColors[Math.floor(Math.random() * buildingColors.length)],
          roughness: 0.8, metalness: 0.2,
        });
        const building = new THREE.Mesh(bGeo, bMat);
        const side = i % 2 === 0 ? 1 : -1;
        building.position.set(
          (Math.random() - 0.5) * 30,
          h / 2 - 1.5,
          side * (6 + Math.random() * 5)
        );
        scene.add(building);

        // Building windows
        const winCount = Math.floor(h / 2);
        for (let j = 0; j < winCount; j++) {
          if (Math.random() > 0.4) {
            const winGeo = new THREE.PlaneGeometry(0.3, 0.3);
            const winMat = new THREE.MeshStandardMaterial({
              color: 0xfbbf24, emissive: 0xfbbf24,
              emissiveIntensity: Math.random() * 0.5 + 0.2,
            });
            const win = new THREE.Mesh(winGeo, winMat);
            win.position.set(
              building.position.x + w / 2 + 0.01,
              building.position.y - h / 2 + j * (h / winCount) + 0.5,
              building.position.z
            );
            win.rotation.y = -Math.PI / 2;
            scene.add(win);
          }
        }
      }

      sceneRef.current = { scene, camera, renderer, truckGroup, wheels, particles, orangeLight, initialized: true };
      initialized = true;

      // Animation loop
      let time = 0;
      const animate = () => {
        animFrameRef.current = requestAnimationFrame(animate);
        time += 0.016;

        // Truck floating + slight rotation
        truckGroup.position.y = Math.sin(time * 0.8) * 0.08;
        truckGroup.rotation.y = Math.sin(time * 0.3) * 0.03;

        // Wheels spinning
        wheels.forEach((w) => {
          w.rotation.x += 0.05;
        });

        // Particles moving
        const posAttr = particles.geometry.attributes.position;
        for (let i = 0; i < particleCount; i++) {
          posAttr.array[i * 3] -= 0.05;
          if (posAttr.array[i * 3] < -20) posAttr.array[i * 3] = 20;
        }
        posAttr.needsUpdate = true;

        // Light pulsing
        orangeLight.intensity = 2 + Math.sin(time * 2) * 0.5;

        // Camera slight orbit
        camera.position.x = 8 + Math.sin(time * 0.2) * 1;
        camera.position.y = 5 + Math.sin(time * 0.15) * 0.3;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      };
      animate();
    };

    // Load Three.js dynamically
    import("three").then((threeModule) => {
      initScene(threeModule);
    }).catch(console.error);

    // Resize handler
    const handleResize = () => {
      if (!sceneRef.current.initialized) return;
      const { camera, renderer } = sceneRef.current;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (sceneRef.current.renderer) {
        sceneRef.current.renderer.dispose();
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
}
