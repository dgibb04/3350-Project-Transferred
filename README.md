# SE3350 Group 50 - Data Care Data Collection

## Client / Front End:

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


