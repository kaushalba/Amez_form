"use client";

import {useState} from "react";
import {supabase} from "@/lib/supabase";
import {Card, CardContent} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input";

export default function Home(){
  const [email, setemail] = useState(" ");
  const [image, setImage] = useState<File | null > (null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async ()=>{
    if(!email|| !image){
      alert("Please fill all fields");
      return;
    }

    try{
      setLoading(true);

      //creating a new file name
      const cleanFileName = image.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
      const fileName = `${Date.now()}-${cleanFileName}`;
      //uploading the image
      const { error: uploadError } = await supabase.storage
        .from("images")
        .upload(fileName, image);

      if (uploadError) {
          console.log(uploadError);
          alert(uploadError.message);
          return;
}
      
      //get a url for the image
      const{data} = supabase.storage
        .from("images")
        .getPublicUrl(fileName);
      const imageURL = data.publicUrl;

      //save to database
      const{error:DBerror} = await supabase
        .from("submissions")
        .insert([
          {
            email,
            image_url:imageURL
          },
        ]);

        if(DBerror){
          console.log(DBerror);
          alert("Database Insert failed");
          return;
        }

        alert("Submit Successfully!!!");

        setImage(null);
        setemail("");

      
    }catch(error){
      console.log(error);
      alert("Something went wrong");
    }finally{
      setLoading(false);
    }

  };
  return(
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <Card className = "w-full max-w-md">
        <CardContent className ="space-y-4 pt-6">
          <h1 className = "text-2xl font-bold">
            Upload Form
             </h1>

             <div className ="space-y-2">
              <Label>Email</Label>
              <Input
              type="email"
              placeholder = "Enter the Email"
              value={email}
              onChange={(e)=> setemail(e.target.value)}
              />
              </div>

              <div className = "space-y-2">
                <Label>Image</Label>
                
                <Input
                type ="file"
                accept="image/*"
                onChange={(e)=> {
                  if(e.target.files?.[0]){
                    setImage(e.target.files[0]);
                  }
                }}

                />

              </div>

              <Button
                type="button"
                className="w-full"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? "uploading.." : "Submit"}

              </Button>
            </CardContent>
           </Card>
      </main>
  );




}
