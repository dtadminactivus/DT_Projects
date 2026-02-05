import React from "react";
import HomeOne from "./components/ui/home/HomeOne";
import HomeTwo from "./components/ui/home/HomeTwo";
import HomeThree from "./components/ui/home/HomeThree";
import HomeFour from "./components/ui/home/HomeFour";
import HomeFive from "./components/ui/home/HomeFive";
import HomeSix from "./components/ui/home/HomeSix";
import AboutFive from "./components/ui/about/AboutFive";

export default function Home() {
  return (
    <div>
      <HomeOne />
      <HomeTwo />
      <HomeThree />
      <HomeFour />
      {/* <HomeFive /> */}
      <AboutFive />
      <HomeSix />
    </div>
  );
}
