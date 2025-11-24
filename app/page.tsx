'use client'
import { useEffect } from "react";
import { initPlanet3D } from "@/componnents/3D/planet";

export default function Home() {

  useEffect(() => {
    initPlanet3D();

  }, []);


  return (
    <div className="page">
      <section className="hero-main">
        <div className="content">
          <div className="flex w-full justify-center">
            <div className="text-9xl font-serif relative top-50">
              You mean the world.
            </div>
          </div>
        </div>
        <canvas className="planet-3d"/>
      </section>
    </div>
  );
}
