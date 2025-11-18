# How to Add Photos to the Home Page

## Step 1: Prepare Your Images

You need two photos:
1. **Chief Minister Photo** - SHRI ANUMULA REVANTH REDDY
2. **Director General of Police Photo** - B.Shivadhar Reddy

## Step 2: Image Requirements

- **Format**: JPG or PNG
- **Recommended Size**: 200x200 pixels (square images work best)
- **Aspect Ratio**: 1:1 (square) is ideal for circular display

## Step 3: Add Images to Project

1. Place your images in the `public/images/` folder:
   - `public/images/cm-photo.jpg` (or `.png`) - Chief Minister photo
   - `public/images/dgp-photo.jpg` (or `.png`) - DGP photo

2. The file names must match exactly:
   - `cm-photo.jpg` for Chief Minister
   - `dgp-photo.jpg` for Director General of Police

## Step 4: Alternative - Use Different File Names

If you want to use different file names, you can update the image paths in `src/components/HomePage.tsx`:

```tsx
// For Chief Minister (around line 63)
src="/images/your-cm-photo.jpg"

// For DGP (around line 92)
src="/images/your-dgp-photo.jpg"
```

## Step 5: Using Online Images (Alternative)

You can also use online image URLs by replacing the `src` attribute with a full URL:

```tsx
src="https://example.com/path/to/cm-photo.jpg"
```

## Notes

- If images are not found, the page will automatically show a user icon as a fallback
- Images will be displayed in circular frames with a blue border
- The images are automatically resized to fit the circular container

## Example Folder Structure

```
auto-fir-app/
├── public/
│   └── images/
│       ├── cm-photo.jpg
│       ├── dgp-photo.jpg
│       └── README.md
└── src/
    └── components/
        └── HomePage.tsx
```

