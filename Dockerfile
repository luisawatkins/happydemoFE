FROM node:20-slim
 
WORKDIR /app
 
RUN npm install -g serve
 
# Copy already-built files from repo (no build step)

COPY dist/apps/happydemo ./build
 
EXPOSE 3000

CMD ["serve", "-s", "build"]

 