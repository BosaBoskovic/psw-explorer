import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BlogFormComponent } from './blog-form/blog-form.component';
import { MyBlogsComponent } from './my-blogs/my-blogs.component';
import { BlogItemComponent } from './my-blogs/blog-item/blog-item.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [
    BlogFormComponent,
    MyBlogsComponent,
    BlogItemComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    RouterModule
  ],
  exports: [
    MyBlogsComponent,
    BlogFormComponent
  ]
})
export class BlogModule { }