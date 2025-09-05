#!/bin/bash
 
echo "Pre-warming CloudFront cache..."
 
urls=(
  "http://dev.happydemo.io"
  "http://dev.happydemo.io/dashboard"
  "http://dev.happydemo.io/sharedworkspace"
  "http://dev.happydemo.io/showcases"
  "http://dev.happydemo.io/customization"
  "http://dev.happydemo.io/personalworkspace"
  "http://dev.happydemo.io/analytics"
  "http://dev.happydemo.io/settings"
  "http://dev.happydemo.io/billing"
)
 
 
for url in "${urls[@]}"
do
  echo -n "$url --> "
  curl -s -L -o /dev/null -w "%{http_code}\n" "$url"
  sleep 5
done
 
echo "Pre-warm complete."