# SE3350 Group 50 - Data Care Data Collection

## Client / Front End:

### Environment Variables:
- EXPO_API_URL=http://192.168.138.148:5001
- for example ^

### Set up and getting it running on localhost:
- cd client (or just get to client directory in terminal)
- npx expo start
    - if you're on campus wifi use 'npx expo start --tunnel' instead
- Download 'Expo Go' on the app store (iPhone)
- Use the camera app to follow the link in the QR code, which will take you to the live development app on your phone
- And / or go to localhost:8081 in a browser to see the live development web app


### File Structure and Explainations:
- assets: Contains all images and other front end assets (leave the 4 default icons)
- components: Contains all .js components used
- style.js: Contains all global styles - check the comments in this and App.js for examples of how to use them and component specific styles
    - Check the docs at: [reactnative.dev/docs/stylesheet](https://reactnative.dev/docs/stylesheet)
    - Try to keep all styling high level and use global styles when possible


### Initial Project Setup (Don't need to run this unless a fresh expo / react app is needed):
- npx create-expo-app client --template blank
- cd client
- npm install
- npx expo install react-dom react-native-web @expo/metro-runtime
- Add "import '@expo/metro-runtime';" to App.js
- npx expo start


## Server / Back End:

## Database Set Up (PostgreSQL)
1. Ensure PostgreSQL is installed on your computer [https://www.postgresql.org/download/]
2. Pull the most recent commit from main branch.
3. Create a new database
- Log into PostgreSQL: psql -U <username>. Replace <username> with your PostgreSQL username (usually "postgres" by default).
- IF psql command doesn't work/cannot be found, add the location of the psql.exe file on your computer to the PATH environment variable.
- Create a new database: CREATE DATABASE <database_name>;
- Exit PostgreSQL shell: \q
4. Navigate to directory containing dump.sql file (group-project-se3350-group-50/server/db)
5. Run the following command to import the schema:
- psql -U <user_name> -d <database_name> -f dump.sql
- Replace <user_name> and <database_name> accordingly.
6. Verify the schema was imported correctly by logging into PostgreSQL and running the following commands:
- \c <database_name>
- \dt
- If you see the tables listed, you have successfully imported the SQL schema. To check schema details of a specific table, run: \d <table_name>
NOTE: If the dump.sql file is not being overwritten, run the following command from the server/db directory: rm dump.sql. Then, run the command to import the schema (step 5).

## Pushing Database Changes to Github
1. Create the dump file. Switch to the directory where the dump file will be created (group-project-se3350-group-50/server/db). Run the following command in the terminal: pg_dump -U <username> -F p -d <database_name> -f dump.sql . Replace <user_name> and <database_name> with the postgres username and database name on your local machine.
2. Commit the changes to Github and push to your individual branch.
3. Verify that the changes were successfully pushed to Github before merging to the main branch.
4. NOTE: If the changes are not overridding the old dump.sql file, execute the following command: rm dump.sql, then proceed with creating the dump file from scratch.


## Setting up Yugabyte and Kubernetes:
Full guide: [https://docs.yugabyte.com/preview/tutorials/quick-start/kubernetes/]
1. Download Minikube from here: [https://minikube.sigs.k8s.io/docs/start/]
2. Add minikube.exe to PATH (default path: C:\Program Files\Kubernetes\Minikube).
3. Install kubectl from [https://kubernetes.io/releases/download/#binaries].
Put the binary file anywhere (I put it in the same folder as Minikube) and make sure it is added to PATH.
Alternatively, you can use run minikube kubectl -- get po -A and use minikube kubectl instead of kubectl.
4. Download Helm from here (Windows amd64 version if you are on windows with intel or amd cpu):
[https://github.com/helm/helm/releases]
5. Place the directory wherever you wish and add it to PATH.
6. Make sure docker desktop is installed and running before step 7.
7. Run:
minikube start --memory=8192 --cpus=4 --disk-size=40g --vm-driver=docker
in an admin command prompt.
Fix any errors you may encounter here and try again. You may need to adjust memory size and so on.
The provided values are recommended by Yugabyte, if needed however we can configure to use less resources.
8. Run the following commands:
helm repo add yugabytedb https://charts.yugabyte.com
helm repo update
kubectl create namespace <namespace_name>

9. This next command is long, make sure you change both instances of <namespace_name>
helm install <namespace_name> yugabytedb/yugabyte --version 2.25.0 --set resource.master.requests.cpu=0.5,resource.master.requests.memory=0.5Gi,resource.tserver.requests.cpu=0.5,resource.tserver.requests.memory=0.5Gi,replicas.master=1,replicas.tserver=1 --namespace <namespace_name>

10. To run the admin UI on [localhost:7000]  with this command (press CTRL+C to stop):
kubectl --namespace <namespace_name> port-forward svc/yb-master-ui 7000:7000

11. To run the yugabyte shell, run this command (use 'exit' to exit):
kubectl --namespace <namespace_name> exec -it yb-tserver-0 -- sh -c "cd /home/yugabyte && ysqlsh -h yb-tserver-0 --echo-queries"

12. Make sure to run:
minikube start --memory=8192 --cpus=4 --disk-size=40g --vm-driver=docker
in the admin command prompt every time you restart, or the variation of that command that worked for you

13. Run:
kubectl port-forward --namespace data-care pod/yb-tserver-0 5433:5433
to start yugabyte on localhost.


## Importing the database to Yugabyte:
1. Navigate into the server/db directory and issue this command to import a database from the dump file:
kubectl cp dump.sql <namespace_name>/yb-tserver-0:/tmp/dump.sql

2. Run the yugabyte shell with step 11 of setup, and issue these commands to import the database from the dump:
CREATE DATABASE <database_name>;
\c db
\i /tmp/dump.sql
