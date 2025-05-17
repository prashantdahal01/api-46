# api-46
## Package MAnager 
   - Library/ plugin/ modules/
   - npm, npx, pnpm, bun, deno, yarn, bower
   - package.JSON  (aggrigated summary of project as whole)
   - package-lock.JSON (Read Only never modify , risk to modify)
   - node_modules/ (Readonly never modify , git ignore)
     - dependency/

     ### Dependancy
     * Global 
       - those required by any project in any machine
       - `npm i/install [-g} <packagename> [-g]`
       - eg: `npm install yarn -g`
       - eg: `npm i typescript -g`
     * Depencancy
       - packages required only by currrent project
       - `npm i [--save <package> -- save]`
       - eg: npm i tailwind 
     * Dev Dependancy
       - Developpment but only in development/local environment 
       - `npm i [--save-dev/-D] <package>  [--save-dev/-D]`
       - eg: `npm i nodemon --save-dev`
     * Uninstall
       - `npm uninstall <package`  

       ##Task
       -folder Architecture
       -SOLID  principle
       -REST API (SOAP, fraphQL, gRPC)
       -Rest services
  