import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';
import { render, ReproPair } from './repro';

// BROKEN: no width, no height, no fill
@Component({
  selector: 'app-product',
  imports: [NgOptimizedImage],
  template: '<img ngSrc="/demo-data/images/desk.svg" alt="A desk" />',
})
class Product {}

// FIXED: the image's intrinsic size
@Component({
  selector: 'app-product-fixed',
  imports: [NgOptimizedImage],
  template: '<img ngSrc="/demo-data/images/desk.svg" width="800" height="400" alt="A desk" />',
})
class ProductFixed {}

export default [
  { broken: (env) => render(Product, env), fixed: (env) => render(ProductFixed, env) },
] satisfies ReproPair[];
