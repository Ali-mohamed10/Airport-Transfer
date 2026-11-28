// import { motion } from "framer-motion";
// import iphoneImage from "../assets/imgs/download app/iPhone.webp";
// import vectorBg from "../assets/imgs/download app/Vector.webp";
// import AppDownloadButtons from "../components/AppDownloadButtons";

// /**
//  * DownloadApp Section
//  * Represents the mobile app promotion section with download links.
//  */
// const DownloadApp = () => {
//   const fadeInUp = {
//     initial: { opacity: 0, y: 30 },
//     whileInView: { opacity: 1, y: 0 },
//     viewport: { once: true },
//     transition: { duration: 0.6, ease: "easeOut" },
//   };

//   return (
//     <section
//       id="download-app"
//       className="relative overflow-hidden bg-background1 pt-20"
//     >
//       {/* Background Decorative Vector */}
//       <div className="absolute md:top-[-10%] -top-50 pointer-events-none w-1/2 h-full select-none">
//         <img
//           src={vectorBg}
//           alt=""
//           className="w-full h-full object-contain"
//           loading="lazy"
//         />
//       </div>

//       <div className="container relative mx-auto px-6 lg:px-12 text-center lg:text-left">
//         <div className="grid grid-cols-1 items-center gap-16 md:grid-cols-2">
//           {/* Left Content */}
//           <motion.div
//             initial="initial"
//             whileInView="whileInView"
//             viewport={{ once: true }}
//             className="z-10 mb-5.5"
//           >
//             <motion.div variants={fadeInUp}>
//               <span className="inline-block rounded-lg bg-main/10 px-6 py-3 text-sm font-semibold tracking-wider text-main uppercase">
//                 DOWNLOAD
//               </span>
//             </motion.div>

//             <motion.h2
//               variants={fadeInUp}
//               className="mt-6 text-3xl md:text-4xl font-bold tracking-tight text-foreground1"
//             >
//               Download Rentcars App for <span className="text-main">FREE</span>
//             </motion.h2>

//             <motion.p
//               variants={fadeInUp}
//               className="mt-6 text-lg leading-8 text-foreground2 max-w-lg mx-auto lg:mx-0"
//             >
//               For faster, easier booking and exclusive deals.
//             </motion.p>

//             <motion.div variants={fadeInUp}>
//               <AppDownloadButtons className="justify-center lg:justify-start mt-10" />
//             </motion.div>
//           </motion.div>

//           {/* Right Image Content */}
//           <motion.div
//             initial={{ opacity: 0, scale: 0.9 }}
//             whileInView={{ opacity: 1, scale: 1 }}
//             viewport={{ once: true }}
//             transition={{ duration: 0.8, ease: "easeOut" }}
//             className="z-10 order-1 lg:order-2 flex justify-center lg:justify-end"
//           >
//             <div className="relative group">
//               {/* Glow effect */}
//               <div className="absolute inset-0 bg-main opacity-20 blur-[100px] rounded-full scale-75 group-hover:scale-100 transition-transform duration-700"></div>

//               <img
//                 src={iphoneImage}
//                 alt="Rentcars Mobile App"
//                 className="download-app relative z-10 h-auto max-h-[500px] lg:max-h-[650px] w-full object-contain drop-shadow-[0_20px_50px_rgba(21,114,211,0.2)] transition-all duration-500"
//                 loading="lazy"
//               />
//             </div>
//           </motion.div>
//         </div>
//       </div>
//     </section>
//   );
// };

// export default DownloadApp;
