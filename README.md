# Optimizer V2 Frontend

This is an Angular application integrated with Maven build system.

## Prerequisites

- Node.js (v20.x or higher)
- npm (v10.x or higher)
- Maven (3.6.x or higher)
- Java JDK (11 or higher) for Maven

## Project Structure

```
optimizer-v2-frontend/
├── src/                      # Angular source files
│   ├── app/                  # Application components
│   ├── assets/              # Static assets
│   ├── index.html           # Main HTML file
│   ├── main.ts              # Application entry point
│   └── styles.css           # Global styles
├── angular.json             # Angular CLI configuration
├── tsconfig.json            # TypeScript configuration
├── package.json             # npm dependencies
├── pom.xml                  # Maven configuration
└── karma.conf.js            # Test configuration
```

## Development

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm start
```

The application will be available at `http://localhost:4200/`

### Build the Application

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Maven Integration

### Build with Maven

Maven will automatically install Node.js and npm, install dependencies, and build the Angular application:

```bash
mvn clean install
```

This will:
1. Install Node.js and npm locally (via frontend-maven-plugin)
2. Run `npm install` to install dependencies
3. Run `npm run build` to build the Angular app
4. Run tests
5. Copy built files to `target/classes/static/`

### Maven Goals

- **Clean**: `mvn clean`
- **Compile**: `mvn compile`
- **Test**: `mvn test`
- **Package**: `mvn package`
- **Install**: `mvn install`

### Skip Tests

```bash
mvn clean install -DskipTests
```

### Skip Frontend Build

To skip the entire frontend build process during development:

```bash
mvn clean install -Dskip.npm
```

## Testing

### Run Unit Tests

```bash
npm test
```

### Run Tests in CI Mode

```bash
npm test -- --watch=false --browsers=ChromeHeadless
```

## Code Quality

### Lint the Code

```bash
npm run lint
```

## Integration with Backend

The Maven build is configured to package the Angular application so it can be served by a Spring Boot backend or any other Java web application. The built files are copied to `target/classes/static/`, which is the standard location for static resources in Spring Boot.

## Technologies

- **Angular**: 21.x
- **TypeScript**: 5.9.x
- **Maven**: Frontend Maven Plugin 1.15.0
- **Node.js**: 20.10.0
- **npm**: 10.2.5

## Additional Commands

### Watch Mode

Build the application and rebuild on file changes:

```bash
npm run watch
```

### Production Build

```bash
npm run build
```

## Troubleshooting

### Port Already in Use

If port 4200 is already in use, you can specify a different port:

```bash
ng serve --port 4300
```

### Clear npm Cache

```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Clear Maven Cache

```bash
mvn clean
rm -rf node/ target/
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Run tests: `npm test`
4. Build the project: `mvn clean install`
5. Submit a pull request

## License

[Specify your license here]

