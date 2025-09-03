# TODO: Integrate Azure Blob Storage for Hairstyle Images

## Tasks
- [ ] Install @azure/storage-blob package
- [ ] Create Azure Blob Storage service (azure-blob.service.ts)
- [ ] Update hairstyles data model to include imageUrl
- [ ] Modify hairstyles.component.ts to add image upload functionality
- [ ] Update data.service.ts to handle imageUrl in hairstyles
- [ ] Update hairstyles component template to display images
- [ ] Test image upload and display functionality

## Notes
- Azure Blob Storage will be used to store hairstyle images
- Images will be uploaded when adding/editing hairstyles
- Image URLs will be stored in the hairstyles data
- Need Azure Storage account credentials (connection string, container name)
