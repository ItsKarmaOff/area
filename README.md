# 🌐 AREA (Action-REAction) 🔗

![AREA](docs/preview.png)



## Table of contents 📑

- [Description](#description-)
- [Usage](#usage-%EF%B8%8F)
- [Result](#result-)
- [Compilation](#compilation-%EF%B8%8F)
- [Documentation](#documentation-)
- [Organisation](#organisation-)
- [Contributors](#contributors-)



## Description 📝

The **Action-REAction (AREA)** project was carried out by **teams of 5** during our **third year** in the [**EPITECH**](https://www.epitech.eu/) Grande École program.  
Its purpose is to design an **automation platform** similar to [**IFTTT**](https://ifttt.com) or [**Zapier**](https://zapier.com), allowing users to connect various online services and automate actions based on triggers.  

The project requires the development of a **software suite** composed of three interconnected parts:  
- An **application server** implementing all business logic and exposing a REST API.  
- A **web client** providing a browser-based interface to interact with the platform.  
- A **mobile client** allowing users to access the platform on their phones.  

Each client communicates exclusively with the application server, which manages authentication, service subscriptions, and automation workflows.

The core concept revolves around creating **AREAs**, automation rules that connect an **Action** (trigger) to a **REAction** (response).  
For example:
- **Discord → Gmail**: When a new message is posted in a Discord channel, send a notification email via Gmail.
- **GitHub → Slack**: When a new issue is created, send a message on Slack.



## Usage ⚔️

To use the AREA platform, follow these steps.


### 1. Configure the .env file
Create a `.env` file in the root directory of the project.  
You can use the `.env.example` file as a template.  
Fill in the required environment variables and save the file.  
Create a symbolic link to the `.env` file in all necessary subdirectories:
```sh
ln -s ./.env apps/server/.env
ln -s ./.env apps/web/.env
ln -s ./.env apps/mobile/.env
```


### 2. Set up the project

Follow the compilation instructions in the [Compilation](#compilation-%EF%B8%8F️) section to set up the project.  
Install all dependencies and build the project with the `pnpm run full-build` command.


### 3. Run the project

To run the AREA platform, you need to start the server and the clients.

#### Developper mode
To start the project in developer mode, use this command in a terminal:
```sh
pnpm run dev
```

You will need the Expo Go app on your mobile device to run the mobile application.
For use the mobile app, open another terminal and run:
```sh
cd apps/mobile
pnpm run dev
# Then after, press "s" for Expo Go and scan the QR code with your mobile device
```

#### Production mode
To start the project in production mode, use this command in a terminal:
```sh
pnpm run start
```

For use the mobile app, you need to build it :
```sh
cd apps/mobile
pnpm run android
# or
pnpm run ios
```

#### Docker mode
The easiest way to run the project is to use Docker.  
Make sure you have Docker and Docker Compose installed on your machine.  
Then, you can start the project with this command:
```sh
docker-compose up
```
It can take some time to build the Docker images the first time you run this command.  
For more information, please refer to the [DOCKER_GUIDE.md](docs/DOCKER_GUIDE.md) file.


### 4. Ngrok (optional)

If you want to expose your local server to the internet, you can use Ngrok.  
First, you need to install and configure Ngrok on your machine.  
Then, you can start Ngrok with this command:
```sh
ngrok http --domain=your_domain --pooling-enabled 8080
```



## Result 🚩

The result of this project is a **perfect AREA** with all the features requested in the specifications.  
We have implemented a total of **8 services** with **25 actions and reactions** available.  
If you discover a **problem** or an **error**, don't hesitate to **create an issue** and **report it** to us as soon as possible.


### Defense

TODO



## Compilation 🛠️


### Requirements

This project use **Node.js v22.19.0**, **pnpm 10.20.0** and **npm** as package managers.  
You need to install them if you don't have them already.   

Before compiling the project, you need to install the dependencies.  
You can install them with this command :
```sh
pnpm install
cd apps/mobile
npm install
cd -
```


### Compiling the project

You can build the project with this command :
```sh
pnpm run build
```

You can lint the project with this command :
```sh
pnpm run lint
```

If you want to debug the project (only if something crashes), you can use this command :
```sh
pnpm run debug
```

If you want to reformat the code, you can use this command :
```sh
pnpm run format
```

You can use this command to do all this 4 actions at once :
```sh
pnpm run full-build
```


### Unit tests

You can launch the unit tests with this command :
```sh
pnpm run test
```



## Documentation 📚

The documentation of the project is available in the `docs/` folder or in [wiki pages](https://github.com/EpitechPGE3-2025/G-DEV-500-NCE-5-1-area-1/wiki).  
The API documentation is available [here](apps/server/src/swagger/doc.yaml) and when you start the server, you can access it at [`http://localhost:8080/api-docs`](http://localhost:8080/api-docs).  
For more information, please refer to the [HOWTOCONTRIBUTE.md](HOWTOCONTRIBUTE.md) file.



## Organisation 📦

The organisation of the Git repository is crucial.  
Every member of the team must **follow the rules to keep the repository clean and organized**.  

All tasks, issues and pull requests must be managed using **GitHub Projects**.  
The project board is accessible [here](https://github.com/orgs/EpitechPGE3-2025/projects/89).  
When you use the project board, you must follow this [**guide**](docs/git/GITHUB_PROJECT_GUIDE.md).  

The branches must follow this [**policy**](docs/git/BRANCH_POLICY.md).  
The commits must follow this [**policy**](docs/git/COMMIT_POLICY.md).  
Before pushing a commit, the code format, compilation and unit tests must be verified.  
If the conditions are not met, we'll be notified by GitHub actions!

If you want to contribute to the project, please read the [HOWTOCONTRIBUTE.md](HOWTOCONTRIBUTE.md) file.



## Contributors 👥

For this project, we were a group of **5 people**. Here are the people in the group:
- [Christophe GERARDIN-LOUISON](https://github.com/ChrisG-L)
- [Christophe VANDEVOIR](https://github.com/ItsKarmaOff)
- [Gianni TUERO](https://github.com/xJundo)
- [Killian PLUENET](https://github.com/Pluenet-Killian)
- [Nicolas TORO](https://github.com/toro-nicolas)
