update public.memberships
   set allowed_modules = array_append(allowed_modules, 'cash_register'::public.app_module)
 where allowed_modules is not null
   and 'sales_report'::public.app_module = any (allowed_modules)
   and not ('cash_register'::public.app_module = any (allowed_modules));
