
// const router = require("express").Router();
// const authRouter = require("../modules/auth/auth.router")

// router.get('/', (request, response, next) => {
//     // res.end("Hello World")
//     response.json({
//         data:"Happy New Year",
//         message:"Happy new year Too Everyone",
//         status:"ok",
//         options:null
//     });
// })

// router.get('/about-us', (request, response, next) => {
//     response.json({
//         data: null,
//         message: "prashant",
//         status: "OK",
//         options: null
//     })

// })
//  router.get('/upcommingclass', (requst, response, next) => {
//     response.json({
//         data:{
//             title:"Find Our Upcoming Class Schedule Here!",
//             subtitle:"Feel free to browse through our courses and their timings.",
//             courses:[
//                { title:"Java Training Package",
//                  img:"https://broadwayinfosys.com/java/java-training-package-in-nepal",
//                  duration:"3 Months",
//                  upcommingclasses:[{
//                     date: "2025"
//                  }]

//                }]


            
//         } ,
//         message: "Upcomming Classes link",
//         status:"Upcomming list",
//         options:"ok"
//     }) 
//  })



//  //cources

//  router.get('/cources', (request, response, next) => 
//     response.json({
//         data: [
//             {
//                 title: "Web Design / Front End Development",
//                 subtitle: null
//             },
//             {
//                 title: "AI",
//                 subtitle: [
//                     "AI with Python: Machine Learning, Deep Learning & Generative AI (LLMs) Training",
//                     "AI for everyone",
//                     "Prompt Engineering"
//                 ]
//             },
//             {
//                 title:"Python",
//                 subtitle:[
//                    " Python & Django Training",
//                    "AI with Python: Machine Learning, Deep Learning & Generative AI (LLMs) Training",
//                    "Data Science & ML with Python",
//                    "Machine learning with Python Training",
//                    "Deep Learning with Python Training"
//                 ]
//             }
//         ],
//         message: "prashant",
//         status: "OK",
//         options: null
//     }));
// {};



// router.use('/auth', authRouter)

// module.exports = router;

const router = require("express").Router();
const authRouter = require("../modules/auth/auth.router");

// Default routes
router.get('/', (req, res) => {
    res.json({ message: "Root working", status: "OK" });
});

// Mounting auth routes under `/auth`
router.use('/auth', authRouter);

module.exports = router;

