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

       ##Task (MVC Pattern)
       -folder Architecture
       -SOLID  principle(Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, and Dependency Inversion) i-> o -> 
       -REST API (SOAP, fraphQL, gRPC)
       -Rest services
  ### Dynamic project
  3 layers of projects
    - Data layer
    - Business/APPlication/logical layer
    - Pressentation layer

 ## (()) =>{

 ###  }() //IIFE(Immediately Invoked Function Expression )
     

### folder architecture 
  ```js
  /**
   * node_modules/
   * public/
   *   uploads/
   * src/
   *   config/
   *   constants/
   *   modules(app)/
   *   middlewares/
   *   services/
   *   utilities/
   * .gitignore
   * index.js
   * package-lock.json
   * package.json
   * 
   * 

  ```



  ### Rest API
   - methods (GET, POST, PUT, DELETE)


   - Authorization and Authentication
   - Registration
   - Activation
   - Login
   - System access
   - Update profile
   - Update Password
   - Logout
   - Forget password
   - Reset password
   
   Brand Module
    - create
    - list
    - UPdate
    - Delete
    - Brand based product get

Category Module
   - create
    - list
    - UPdate
    - Delete
    - Brand based product get

User
  - Create
  - List
  - update 
  - Delete
  - Detail view of the user
  - Chat 
  - Histrory
  - Bill Transaction
  

 product
  - create
  - list
  - update
  - delete

 orders
  - create
  - list
  - Update
  - Delete
  - order Details
  - Transaction 

### Mongodb Steps:
-  Establish Connection Between the server
  - `mongosh<clusterUrl>`
- Swith to DB
 - `use <dbName>`

-DB Entry
 - ``db.<collectionName>.insertOne(jsonObj)
 - `db.<collectionName>.insertMany(jsonObj)


- DB read
`db.<collectionName>.find(filter,projection,objects)`
`db.<collectionName>.findOne(filter,projection,objects)`

### filter in query
  <!-- ```json
{
  "key": "valve" // key="valve"

}
{
  "key": "valve",
  "key1": "value1"
} -->