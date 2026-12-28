# Rangiri Adventure Park

Static website for Rangiri Adventure Park in Dambulla, Sri Lanka. The six pages cover the park, adventure activities, team building, photo gallery, group background and enquiries.

## Local preview

From the project root, run the following command.

```sh
python3 -m http.server 5501 --bind 127.0.0.1
```

Visit [the local website](http://127.0.0.1:5501/). No build step is needed.

## Maintenance

- Keep the root entry point, Views, CSS, Scripts and Assets together when deploying. Asset names are case-sensitive.
- The header and footer are static markup shared across the six HTML files. Keep updates in sync.
- The original artwork is in `Assets/Images/logos/LOGO.png`. The pages use the compact `rangiri.webp` export and the `rangiri-*.png` icons in the same folder. Update these exports together when replacing the logo.
- Anton and DM Sans are served locally with their licences in `Assets/Fonts`.
- The current [package guide](Assets/Pdf/Rangiri-Adventure-Park-Packages.pdf) is linked from the home, adventure and contact pages.
- Email links go to the promotions inbox. The adventure and contact forms use the existing FormSubmit recipient. Verify email delivery on the deployed domain with the inbox owner.
- The Contact Us page embeds Google Maps at the park’s exact coordinates. If the park moves, update the iframe in `Views/contactUs.html` and the Google Maps links on all six pages together.
- The video player, Google Maps, Facebook, TikTok and FormSubmit need an internet connection.
